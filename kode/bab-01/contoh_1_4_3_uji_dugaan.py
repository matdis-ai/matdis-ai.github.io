from sympy import isprime

# Dugaan: n*n + n + 41 selalu bilangan prima
def f(n):
    return n * n + n + 41

lolos = [n for n in range(40) if isprime(f(n))]
print("n = 0..39 lolos:", len(lolos), "dari 40")

gagal = next(n for n in range(100) if not isprime(f(n)))
print("Gagal pertama: n =", gagal, " f(n) =", f(gagal),
      "=", 41, "x", f(gagal) // 41)
