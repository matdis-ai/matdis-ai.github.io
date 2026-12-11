import networkx as nx

# R = rumah, P = posko pengungsian; bobot = menit jalan kaki
jalan = [("R", "A", 3), ("R", "B", 5), ("A", "C", 4),
         ("B", "C", 3), ("A", "D", 7), ("C", "D", 2),
         ("C", "P", 6), ("D", "P", 3)]
G = nx.Graph()
G.add_weighted_edges_from(jalan)

def rute(G):
    jalur = nx.dijkstra_path(G, "R", "P")
    menit = nx.dijkstra_path_length(G, "R", "P")
    return "-".join(jalur), menit

print("Normal :", rute(G))

# Banjir: jalan A-C dan D-P tergenang, sisi dihapus dari graf
G_banjir = G.copy()
G_banjir.remove_edges_from([("A", "C"), ("D", "P")])
print("Banjir :", rute(G_banjir))

# Jika C-P juga tergenang, apakah posko masih bisa dicapai?
G_parah = G_banjir.copy()
G_parah.remove_edge("C", "P")
ada = nx.has_path(G_parah, "R", "P")
print("Parah  : posko terjangkau?", ada)
