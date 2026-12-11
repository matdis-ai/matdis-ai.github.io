import networkx as nx
import matplotlib.pyplot as plt

A = [1, 2, 3, 4]
R = [(a, b) for a in A for b in A if b % a == 0]

G = nx.DiGraph()
G.add_nodes_from(A)
G.add_edges_from(R)    # pasangan (a, a) menjadi gelang

pos = {1: (0, 1), 2: (1, 1), 3: (0, 0), 4: (1, 0)}
nx.draw_networkx(G, pos, node_color="lightblue", node_size=900,
                 arrowsize=20, font_weight="bold")
plt.title('Graf berarah relasi "habis membagi"')
plt.axis("off")
plt.savefig("graf_relasi.png", dpi=150)
plt.show()
