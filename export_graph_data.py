import pandas as pd
import networkx as nx
import json
import html
import os

edge_list = pd.read_csv('edge_list.csv', index_col=[0])
company_list = pd.read_csv('company_list.csv', index_col=[0])
individual_list = pd.read_csv('individual_list.csv', index_col=[0])

# Person lookup: id -> {name, yearOfBirth}
person_lookup = {}
for _, row in individual_list.iterrows():
    pid = int(row['id'])
    yob = int(row['YearOfBirth'])
    person_lookup[pid] = {
        'name': str(row['Name']),
        'yearOfBirth': yob if yob > 0 else None,
    }

# Board count from edge_list (source of truth)
board_counts = edge_list.groupby('id')['StockCode'].nunique()

# Company lookup: code -> {fullName, catId}
company_lookup = {}
for _, row in company_list.iterrows():
    code = str(row['CompanyCode']).strip()
    company_lookup[code] = {
        'fullName': html.unescape(str(row['FullName'])).strip(),
        'catId': int(row['CatID']),
    }

G = nx.Graph()
person_nodes: dict = {}
company_nodes: dict = {}
edges = []

for _, row in edge_list.iterrows():
    pid = int(row['id'])
    stock_code = str(row['StockCode']).strip()
    position = str(row['Position']).strip()

    if pid not in person_lookup:
        continue

    person_nid = f"person_{pid}"
    company_nid = f"company_{stock_code}"

    if person_nid not in person_nodes:
        p = person_lookup[pid]
        person_nodes[person_nid] = {
            'id': person_nid,
            'type': 'person',
            'label': p['name'],
            'yearOfBirth': p['yearOfBirth'],
            'boardCount': int(board_counts.get(pid, 2)),
            'clusterId': -1,
        }
        G.add_node(person_nid)

    if company_nid not in company_nodes:
        c = company_lookup.get(stock_code, {'fullName': stock_code, 'catId': 0})
        company_nodes[company_nid] = {
            'id': company_nid,
            'type': 'company',
            'code': stock_code,
            'fullName': c['fullName'],
            'catId': c['catId'],
            'clusterId': -1,
        }
        G.add_node(company_nid)

    G.add_edge(person_nid, company_nid)
    edges.append({'source': person_nid, 'target': company_nid, 'position': position})

# Detect clusters via connected components (sorted largest first)
components = sorted(nx.connected_components(G), key=len, reverse=True)

clusters = []
cluster_id_map: dict = {}
for i, comp in enumerate(components):
    comp_companies = sorted([n for n in comp if n.startswith('company_')])
    comp_persons = sorted([n for n in comp if n.startswith('person_')])
    for node in comp:
        cluster_id_map[node] = i
    clusters.append({
        'id': i,
        'companies': [n.replace('company_', '') for n in comp_companies],
        'personIds': [n.replace('person_', '') for n in comp_persons],
        'size': len(comp),
    })

all_nodes = []
for nid, data in person_nodes.items():
    data['clusterId'] = cluster_id_map.get(nid, -1)
    all_nodes.append(data)
for nid, data in company_nodes.items():
    data['clusterId'] = cluster_id_map.get(nid, -1)
    all_nodes.append(data)

output = {
    'nodes': all_nodes,
    'edges': edges,
    'clusters': clusters,
    'stats': {
        'totalCompanies': len(company_nodes),
        'totalPersons': len(person_nodes),
        'totalClusters': len(clusters),
        'totalEdges': len(edges),
    },
}

os.makedirs('dashboard/src/data', exist_ok=True)
with open('dashboard/src/data/graph_data.json', 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

print(f"Exported {len(all_nodes)} nodes ({len(person_nodes)} persons + {len(company_nodes)} companies)")
print(f"         {len(edges)} edges, {len(clusters)} clusters")
print(f"         Largest cluster: {clusters[0]['size']} nodes "
      f"({len(clusters[0]['companies'])} companies, {len(clusters[0]['personIds'])} persons)")
print(f"         Top 5 cluster sizes: {[c['size'] for c in clusters[:5]]}")
