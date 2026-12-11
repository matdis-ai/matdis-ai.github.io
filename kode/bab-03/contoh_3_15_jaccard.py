def jaccard(X, Y):
    """Kemiripan Jaccard; dua himpunan kosong dianggap sama."""
    if not X | Y:
        return 1.0
    return len(X & Y) / len(X | Y)

ani = {"Python", "Statistika", "Matdis", "Basis Data"}
budi = {"Python", "Matdis", "Basis Data", "AI Dasar"}
citra = {"Desain", "Statistika", "Fotografi"}

print("J(Ani, Budi)  =", round(jaccard(ani, budi), 2))
print("J(Ani, Citra) =", round(jaccard(ani, citra), 2))

# Rekomendasi: kursus pengguna paling mirip yang belum diambil Ani
lain = {"Budi": budi, "Citra": citra}
mirip = max(lain, key=lambda n: jaccard(ani, lain[n]))
print("Paling mirip:", mirip)
print("Rekomendasi :", sorted(lain[mirip] - ani))
