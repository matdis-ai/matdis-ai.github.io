from sympy import isprime, factorint

# Fermat (1640) menduga 2**(2**n) + 1 selalu prima
for n in range(6):
    F = 2 ** (2 ** n) + 1
    print(f"n = {n}: {F} prima? {isprime(F)}")

print("Faktor untuk n = 5:", factorint(2 ** 32 + 1))
