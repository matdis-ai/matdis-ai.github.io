from itertools import combinations

def himpunan_kuasa(S):
    """Semua himpunan bagian S, dari yang terkecil."""
    S = sorted(S)
    return [set(c) for r in range(len(S) + 1)
            for c in combinations(S, r)]

P = himpunan_kuasa({"a", "b", "c"})
print("Banyak anggota P({a,b,c}):", len(P))
for X in P:                          # dicetak urut agar rapi
    print("  {" + ", ".join(sorted(X)) + "}")

# Periksa hukum De Morgan untuk SEMUA pasangan himpunan bagian U
U = {1, 2, 3, 4}
semua = himpunan_kuasa(U)
cocok = sum(U - (A & B) == (U - A) | (U - B)
            for A in semua for B in semua)
print("Pasangan diperiksa:", len(semua) ** 2, " cocok:", cocok)
