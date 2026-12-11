import networkx as nx

G = nx.Graph()
G.add_weighted_edges_from([
    ("A", "B", 5), ("A", "C", 1), ("B", "C", 2), ("B", "D", 1),
    ("C", "D", 4), ("C", "E", 8), ("D", "E", 3), ("D", "F", 6)])

# Versi asisten AI: "jalur terpendek" tanpa memperhatikan bobot
jalur_ai = nx.shortest_path(G, "A", "F")
print("AI      :", jalur_ai,
      "panjang", nx.path_weight(G, jalur_ai, "weight"))

# Versi benar: Dijkstra memakai bobot
jalur = nx.dijkstra_path(G, "A", "F")
print("Dijkstra:", jalur,
      "panjang", nx.path_weight(G, jalur, "weight"))
