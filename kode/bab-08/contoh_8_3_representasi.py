import numpy as np

# Graf G1 (Gambar 8.9): simpul 1..4, lima sisi
simpul = [1, 2, 3, 4]
sisi = [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4)]

# Daftar ketetanggaan
tetangga = {v: [] for v in simpul}
for u, v in sisi:
    tetangga[u].append(v)
    tetangga[v].append(u)
print("Daftar ketetanggaan:\n", tetangga)

# Matriks ketetanggaan (simetris karena graf tidak berarah)
M = np.zeros((4, 4), dtype=int)
for u, v in sisi:
    M[u - 1, v - 1] = M[v - 1, u - 1] = 1
print("Matriks ketetanggaan:\n", M)

# Derajat = jumlah baris; jumlah derajat = 2 x banyak sisi
derajat = M.sum(axis=1)
print("Derajat:", derajat, " jumlah:", derajat.sum(),
      " 2|E| =", 2 * len(sisi))
