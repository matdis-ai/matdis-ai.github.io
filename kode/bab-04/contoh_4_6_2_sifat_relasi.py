import numpy as np

def matriks_relasi(A, B, R):
    """Matriks 0/1 untuk relasi R dari A ke B."""
    M = np.zeros((len(A), len(B)), dtype=int)
    for (a, b) in R:
        M[A.index(a), B.index(b)] = 1
    return M

def kali_boolean(M1, M2):
    """Perkalian Boolean: AND ganti kali, OR ganti tambah."""
    return ((M1 @ M2) > 0).astype(int)

def refleksif(M):
    return bool(np.all(np.diag(M) == 1))

def simetris(M):
    return bool(np.array_equal(M, M.T))

def antisimetris(M):
    n = len(M)
    return all(not (M[i, j] == 1 and M[j, i] == 1)
               for i in range(n) for j in range(n) if i != j)

def transitif(M):
    M2 = kali_boolean(M, M)
    return bool(np.all(M2 <= M))

def jenis_relasi(M):
    r, s = refleksif(M), simetris(M)
    a, t = antisimetris(M), transitif(M)
    print(f"Refleksif    : {r}")
    print(f"Simetris     : {s}")
    print(f"Antisimetris : {a}")
    print(f"Transitif    : {t}")
    print(f"Ekuivalen    : {r and s and t}")
    print(f"Urutan parsial: {r and a and t}")

# Contoh 4.9: relasi "a habis membagi b" pada A = {1, 2, 3, 4}
A = [1, 2, 3, 4]
R = {(a, b) for a in A for b in A if b % a == 0}
print("R =", " ".join(f"({a},{b})" for a, b in sorted(R)))

M = matriks_relasi(A, A, R)
print("Matriks relasi:\n", M)
print("Invers (transpose):\n", M.T)
jenis_relasi(M)

# Contoh 4.14: kongruen modulo 3 pada {1, ..., 6}
A2 = [1, 2, 3, 4, 5, 6]
R2 = {(a, b) for a in A2 for b in A2 if (a - b) % 3 == 0}
print("Kongruen modulo 3:")
jenis_relasi(matriks_relasi(A2, A2, R2))

kelas = {frozenset(b for b in A2 if (a, b) in R2) for a in A2}
kelas = sorted(kelas, key=min)
print("Kelas ekuivalen:", [sorted(k) for k in kelas])
