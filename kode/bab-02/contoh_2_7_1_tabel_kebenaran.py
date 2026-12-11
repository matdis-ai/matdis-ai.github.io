from itertools import product

def implikasi(a, b):
    return (not a) or b                  # p -> q  setara  ~p v q

def huruf(nilai):
    return "B" if nilai else "S"

# Tabel kebenaran (p v q) ^ ~(p ^ q) dan p -> q
print("p q | p xor q | p -> q")
for p, q in product([True, False], repeat=2):
    xor = (p or q) and not (p and q)
    print(huruf(p), huruf(q), "|", huruf(xor), "      |",
          huruf(implikasi(p, q)))

# Tautologi? Periksa SEMUA baris: ((p -> q) ^ p) -> q
baris = product([True, False], repeat=2)
print("Tautologi:", all(implikasi(implikasi(p, q) and p, q)
                        for p, q in baris))
