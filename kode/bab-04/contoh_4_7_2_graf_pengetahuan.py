import numpy as np

mahasiswa = ["Rina", "Dimas", "Tari"]
kuliah = ["Matematika Diskrit", "Algoritma", "Basis Data"]
dosen = ["Bu Ana", "Pak Budi"]

# Fakta disimpan sebagai tripel (subjek, relasi, objek)
fakta = [
    ("Rina", "mengambil", "Matematika Diskrit"),
    ("Rina", "mengambil", "Algoritma"),
    ("Dimas", "mengambil", "Algoritma"),
    ("Tari", "mengambil", "Basis Data"),
    ("Matematika Diskrit", "diajar_oleh", "Bu Ana"),
    ("Algoritma", "diajar_oleh", "Pak Budi"),
    ("Basis Data", "diajar_oleh", "Pak Budi"),
]

def matriks_relasi(nama, A, B):
    M = np.zeros((len(A), len(B)), dtype=int)
    for s, r, o in fakta:
        if r == nama:
            M[A.index(s), B.index(o)] = 1
    return M

MR = matriks_relasi("mengambil", mahasiswa, kuliah)
MS = matriks_relasi("diajar_oleh", kuliah, dosen)
MT = ((MR @ MS) > 0).astype(int)  # perkalian Boolean
print(MR, MS, MT, sep="\n\n")

for i, m in enumerate(mahasiswa):
    nama = [dosen[j] for j in range(len(dosen)) if MT[i, j]]
    print(m, "diajar oleh:", nama)
