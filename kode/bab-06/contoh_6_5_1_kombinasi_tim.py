from itertools import combinations

# Data tim
tim = ['A', 'B', 'C', 'D', 'E', 'F']

# a. Kombinasi 4 orang
kombinasi = list(combinations(tim, 4))
print("Kombinasi 4 orang:")
for i in range(0, len(kombinasi), 5):   # 5 kombinasi per baris
    baris = kombinasi[i:i + 5]
    print("  " + "  ".join("".join(k) for k in baris))

# b. Jumlah kombinasi
jumlah_kombinasi = len(kombinasi)
print("Jumlah kombinasi yang mungkin:", jumlah_kombinasi)
