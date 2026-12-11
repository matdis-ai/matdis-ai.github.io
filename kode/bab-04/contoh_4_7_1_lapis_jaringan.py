import numpy as np

W = np.array([[2, -1, 3],
              [-1, 2, 0]])      # bobot: 2 neuron, 3 masukan
b = np.array([-4, 0])           # bias tiap neuron
x = np.array([1, 0, 1])         # masukan

z = W @ x + b
a = (z > 0).astype(int)         # fungsi aktivasi langkah
print("Wx     =", W @ x)
print("z      =", z)
print("aktif  =", a)

# Dua lapis tanpa fungsi aktivasi sama dengan satu lapis
V = np.array([[1, 2]])
print("V(Wx)  =", V @ (W @ x))
print("VW     =", V @ W)
print("(VW)x  =", (V @ W) @ x)
