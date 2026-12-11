latih = ["saya suka belajar matematika",
         "saya suka belajar python",
         "matematika membantu belajar ai"]

# Kosakata = himpunan semua kata pada data latih
V = set()
for kalimat in latih:
    V = V | set(kalimat.split())
print("Kosakata:", " ".join(sorted(V)))
print("|V| =", len(V))

baru = "saya suka belajar graf dan pohon".split()
asing = set(baru) - V                 # kata di luar kosakata
print("Di luar kosakata:", " ".join(sorted(asing)))
print("Dikenal:", len(set(baru) & V), "dari", len(set(baru)))

# Kata asing diganti token khusus [UNK]
print([k if k in V else "[UNK]" for k in baru])
