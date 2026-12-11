import networkx as nx
import matplotlib.pyplot as plt

# Membuat graf tidak berarah
G = nx.Graph()

# Menambahkan simpul
G.add_nodes_from(["A", "B", "C", "D", "E", "F"])

# Menambahkan sisi dan bobot
G.add_edge("A", "B", weight=5)
G.add_edge("A", "C", weight=1)
G.add_edge("B", "C", weight=2)
G.add_edge("B", "D", weight=1)
G.add_edge("C", "D", weight=4)
G.add_edge("C", "E", weight=8)
G.add_edge("D", "E", weight=3)
G.add_edge("D", "F", weight=6)

# Menampilkan graf
pos = nx.spring_layout(G, seed=3)   # posisi simpul tetap
nx.draw(G, pos, with_labels=True, node_color="#0F4C5C",
        font_color="white", edge_color="#5B6B70", node_size=600)
labels = nx.get_edge_attributes(G, "weight")
nx.draw_networkx_edge_labels(G, pos, edge_labels=labels)
plt.show()

# Menghitung jarak terpendek dari A ke F dengan Dijkstra
jalur = nx.dijkstra_path(G, source="A", target="F")
jarak = nx.dijkstra_path_length(G, source="A", target="F")

print(f"Jalur terpendek dari A ke F: {jalur}")
print(f"Panjang jalur terpendek: {jarak}")
