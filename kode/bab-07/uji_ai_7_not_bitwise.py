from itertools import product


# Versi asisten AI: implikasi x -> y = x' + y memakai ~
def implikasi_ai(x, y):
    return 1 if (~x | y) else 0


# Versi yang benar: NOT pada bit 0/1 adalah 1 - x
def implikasi(x, y):
    return (1 - x) | y


print("x y | AI  benar")
for x, y in product((0, 1), repeat=2):
    print(x, y, "|", implikasi_ai(x, y), "  ", implikasi(x, y))

# Penyebabnya: ~ membalik semua bit bilangan bulat
print("~0 =", ~0, " ~1 =", ~1, " ~1 | 0 =", ~1 | 0)
