from itertools import product

def sah(premis, kesimpulan, n):
    """Sah jika tidak ada baris dengan semua premis benar
    tetapi kesimpulan salah. Jika ada, kembalikan baris itu."""
    for nilai in product([True, False], repeat=n):
        premis_benar = all(f(*nilai) for f in premis)
        if premis_benar and not kesimpulan(*nilai):
            return False, nilai
    return True, None

jika = lambda a, b: (not a) or b

# Modus tollens: p -> q, ~q  |-  ~p
print(sah([lambda p, q: jika(p, q), lambda p, q: not q],
          lambda p, q: not p, 2))

# Menegaskan konsekuen: p -> q, q  |-  p   (keliru)
print(sah([lambda p, q: jika(p, q), lambda p, q: q],
          lambda p, q: p, 2))
