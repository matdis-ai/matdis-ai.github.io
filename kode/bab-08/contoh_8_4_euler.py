import networkx as nx

# Königsberg: A utara, B selatan, C pulau, D timur; 7 jembatan
K = nx.MultiGraph([("A", "C"), ("A", "C"), ("B", "C"), ("B", "C"),
                   ("A", "D"), ("B", "D"), ("C", "D")])
print("Derajat Königsberg:", dict(K.degree()))
print("Sirkuit Euler?", nx.is_eulerian(K),
      " Lintasan Euler?", nx.has_eulerian_path(K))

# Graf Euler pada Gambar 8.11
E = nx.Graph([(1, 2), (1, 6), (2, 3), (2, 6), (2, 5), (3, 5),
              (3, 7), (3, 4), (4, 7), (6, 7), (5, 6), (5, 7)])
print("Gambar 8.11 Euler?", nx.is_eulerian(E))
sirkuit = [u for u, v in nx.eulerian_circuit(E, source=1)] + [1]
print("Satu sirkuit Euler:", sirkuit)
