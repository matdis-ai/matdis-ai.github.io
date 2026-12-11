# Fungsi berhingga disimpan sebagai dict:
# kunci = anggota domain, nilai = petanya
def injektif(f):
    nilai = list(f.values())
    return len(nilai) == len(set(nilai))   # tidak ada peta kembar

def surjektif(f, kodomain):
    return set(f.values()) == set(kodomain)

def periksa(nama, f, kodomain):
    inj, sur = injektif(f), surjektif(f, kodomain)
    print(f"{nama}: injektif={inj}, surjektif={sur}, "
          f"bijektif={inj and sur}")

g = {1: "c", 2: "a", 3: "a"}               # Contoh 5.2
h = {1: 2, 2: 1, 3: 3}                     # Contoh 5.2
k = {n: n % 5 for n in range(10)}          # sisa bagi 5

periksa("g", g, ["a", "b", "c"])
periksa("h", h, [1, 2, 3])
periksa("k", k, range(5))

# Invers ada hanya jika fungsinya bijektif
h_invers = {y: x for x, y in h.items()}
print("invers h:", h_invers)
