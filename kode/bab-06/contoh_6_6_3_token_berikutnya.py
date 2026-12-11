import random
from collections import Counter

kata = ["cerah", "mendung", "hujan"]
peluang = [0.6, 0.3, 0.1]     # peluang setelah "Hari ini cuaca"

random.seed(7)
for _ in range(3):
    pilihan = random.choices(kata, weights=peluang)[0]
    print("Hari ini cuaca", pilihan)

# Frekuensi relatif dari 10 000 kali pemilihan
hitung = Counter(random.choices(kata, weights=peluang, k=10_000))
for k in kata:
    print(f"{k:7s}: {hitung[k] / 10_000:.3f}")
