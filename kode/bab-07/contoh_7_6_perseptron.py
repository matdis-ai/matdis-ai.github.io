from itertools import product


def perseptron(w1, w2, b):
    """Keluaran untuk masukan (0,0), (0,1), (1,0), (1,1)."""
    masukan = product((0, 1), repeat=2)
    return [int(w1 * x1 + w2 * x2 + b > 0) for x1, x2 in masukan]


print("AND  :", perseptron(2, 2, -3))
print("OR   :", perseptron(2, 2, -1))
print("NAND :", perseptron(-2, -2, 3))

# Mencari bobot di grid -3, -2.5, ..., 3 untuk tiap target
nilai = [k / 2 for k in range(-6, 7)]
target = {"AND": [0, 0, 0, 1], "OR": [0, 1, 1, 1],
          "XOR": [0, 1, 1, 0]}
for nama, t in target.items():
    cocok = sum(perseptron(w1, w2, b) == t
                for w1, w2, b in product(nilai, repeat=3))
    print(f"{nama:4} : {cocok} kombinasi bobot cocok "
          f"dari {len(nilai) ** 3}")


# XOR dengan dua lapis: x1 XOR x2 = OR(x1, x2) AND NAND(x1, x2)
def xor_dua_lapis(x1, x2):
    h1 = int(2 * x1 + 2 * x2 - 1 > 0)      # OR
    h2 = int(-2 * x1 - 2 * x2 + 3 > 0)     # NAND
    return int(2 * h1 + 2 * h2 - 3 > 0)    # AND


print("XOR dua lapis:",
      [xor_dua_lapis(a, b) for a, b in product((0, 1), repeat=2)])
