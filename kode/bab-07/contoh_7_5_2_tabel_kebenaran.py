from itertools import product


def tabel_kebenaran(f, n):
    """Daftar (masukan, keluaran) untuk semua 2**n masukan."""
    return [(x, int(f(*x))) for x in product((0, 1), repeat=n)]


def setara(f, g, n):
    """Setara jika keluarannya sama untuk semua masukan."""
    return all(f(*x) == g(*x) for x in product((0, 1), repeat=n))


# Fungsi mayoritas: bernilai 1 jika minimal dua masukan bernilai 1
def mayoritas(x, y, z):
    return (x and y) or (x and z) or (y and z)


print(" x y z | M")
for (x, y, z), m in tabel_kebenaran(mayoritas, 3):
    print(f" {x} {y} {z} | {m}")

# Memeriksa hukum distributif (ii): A + BC = (A + B)(A + C)
kiri = lambda a, b, c: a or (b and c)
kanan = lambda a, b, c: (a or b) and (a or c)
print("A + BC = (A + B)(A + C)?", setara(kiri, kanan, 3))

# Kesalahan umum: (A + B)' = A' + B' ?
salah1 = lambda a, b: not (a or b)
salah2 = lambda a, b: (not a) or (not b)
print("(A + B)' = A' + B'?     ", setara(salah1, salah2, 2))
