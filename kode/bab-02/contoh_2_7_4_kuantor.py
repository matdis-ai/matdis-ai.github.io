nilai = {"Ani": 85, "Budi": 72, "Cici": 90, "Dodi": 58}

# P(x): x lulus (nilai >= 60)
lulus = lambda x: nilai[x] >= 60

print("Semua lulus?   ", all(lulus(x) for x in nilai))
print("Ada yang lulus?", any(lulus(x) for x in nilai))

# Negasi:  ~(semua lulus)  setara  ada yang tidak lulus
print("Tidak lulus:   ", [x for x in nilai if not lulus(x)])
