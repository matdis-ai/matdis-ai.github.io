from collections import deque

# Graf sederhana pada Gambar 8.4, tetangga diurutkan menaik
G = {1: [2, 7], 2: [1, 3, 4], 3: [2], 4: [2, 5],
     5: [4, 6, 7], 6: [5], 7: [1, 5]}


def bfs(G, awal):
    dikunjungi, antrean = [awal], deque([awal])
    while antrean:
        u = antrean.popleft()            # ambil dari DEPAN
        for v in G[u]:
            if v not in dikunjungi:
                dikunjungi.append(v)
                antrean.append(v)
    return dikunjungi


def dfs(G, u, dikunjungi=None):
    if dikunjungi is None:
        dikunjungi = []
    dikunjungi.append(u)
    for v in G[u]:                       # selami tetangga pertama
        if v not in dikunjungi:
            dfs(G, v, dikunjungi)
    return dikunjungi


print("BFS dari 1:", bfs(G, 1))
print("DFS dari 1:", dfs(G, 1))
