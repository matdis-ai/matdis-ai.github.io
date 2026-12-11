# Memeriksa Contoh 3.5 dan 3.6 dengan tipe set Python
A = {1, 2, 3}
B = {3, 4, 5}
print("A | B =", A | B)              # gabungan
print("A & B =", A & B)              # irisan
print("A - B =", A - B)              # selisih
print("B - A =", B - A)
print("A ^ B =", A ^ B)              # beda setangkup

# Komplemen selalu dihitung terhadap semesta U
U = {1, 2, 3, 4, 5}
C = {2, 4}
print("komplemen C =", U - C)

# Himpunan bagian: <= untuk subset, < untuk subset sejati
D = {2, 3}
print(D <= A, D < A, A <= A, A < A)
