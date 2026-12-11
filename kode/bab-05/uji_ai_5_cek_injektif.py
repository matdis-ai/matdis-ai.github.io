# Versi dari asisten AI: "f injektif jika semua anggota
# kodomain muncul sebagai peta"
def injektif_ai(f, kodomain):
    return set(f.values()) == set(kodomain)

# Versi yang benar: tidak ada dua masukan dengan peta sama
def injektif(f):
    return len(f.values()) == len(set(f.values()))

k = {n: n % 5 for n in range(10)}
print("versi AI :", injektif_ai(k, range(5)))
print("benar    :", injektif(k))
print("k(0) =", k[0], "dan k(5) =", k[5])
