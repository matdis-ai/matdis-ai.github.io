import networkx as nx

# Jaringan XOR Bab 7 (Gambar 7.4) sebagai graf berarah berbobot
J = nx.DiGraph()
J.add_weighted_edges_from([
    ("x1", "h1", 2), ("x2", "h1", 2), ("x1", "h2", -2),
    ("x2", "h2", -2), ("h1", "y", 2), ("h2", "y", 2)])

print("Siklus?           ", not nx.is_directed_acyclic_graph(J))
print("Urutan hitung     ", list(nx.topological_sort(J)))
print("Banyak bobot      ", J.number_of_edges())
print("Lintasan terpanjang", nx.dag_longest_path(J, weight=None))

# Jaringan 784-128-10 (pengenal angka): banyak sisi = banyak bobot
lapis = [784, 128, 10]
print("Bobot 784-128-10  ",
      sum(a * b for a, b in zip(lapis, lapis[1:])))
