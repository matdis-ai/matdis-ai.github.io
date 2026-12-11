import numpy as np

kalimat = "data membentuk model dan model membaca data"
token = kalimat.split()                   # 1. potong jadi token
kosakata = sorted(set(token))             # 2. himpunan kata unik
nomor = {k: i for i, k in enumerate(kosakata)}  # 3. kata -> id

print("Token   :", " | ".join(token))
print("Kosakata:", kosakata)
print("ID      :", [nomor[t] for t in token])

# 4. Setiap token menjadi vektor 0/1 (one-hot); kalimat = matriks
X = np.zeros((len(token), len(kosakata)), dtype=int)
for baris, t in enumerate(token):
    X[baris, nomor[t]] = 1
print("Ukuran matriks:", X.shape)
print(X[:3])                              # tiga token pertama
