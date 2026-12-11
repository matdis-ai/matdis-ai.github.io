U = set(range(1, 101))
A = {n for n in U if n % 2 == 0}     # habis dibagi 2
B = {n for n in U if n % 3 == 0}     # habis dibagi 3
C = {n for n in U if n % 5 == 0}     # habis dibagi 5

print("|A|, |B|, |C| =", len(A), len(B), len(C))
print("|A&B|, |A&C|, |B&C| =",
      len(A & B), len(A & C), len(B & C))
print("|A&B&C| =", len(A & B & C))

rumus = (len(A) + len(B) + len(C)
         - len(A & B) - len(A & C) - len(B & C)
         + len(A & B & C))
print("Rumus inklusi-eksklusi:", rumus)
print("Dihitung langsung     :", len(A | B | C))
print("Tidak habis dibagi 2, 3, 5:", len(U - (A | B | C)))
print("Hanya habis dibagi 2  :", len(A - B - C))
