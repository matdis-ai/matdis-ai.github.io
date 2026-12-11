from math import comb

# Memilih fitur terbaik dari n fitur: semua himpunan bagian
for n in [12, 20, 30, 50]:
    banyak = f"{2 ** n:,}".replace(",", " ")
    print(f"{n} fitur: {banyak} himpunan bagian")

# Banyak barisan 8 token dari kosakata 30 000 token
banyak = 30_000 ** 8
print("Barisan 8 token:", len(str(banyak)), "digit")

# Memilih 4 fitur dari 12 fitur
print("C(12, 4) =", comb(12, 4))
