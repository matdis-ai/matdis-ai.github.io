# Teks di komputer: setiap karakter adalah bilangan bulat,
# dan setiap bilangan disimpan sebagai deretan bit.
kata = "Diskrit"
for huruf in kata:
    kode = ord(huruf)                    # nomor karakter
    print(huruf, kode, format(kode, "08b"))

# Banyak pola yang dapat dibentuk oleh n bit
for n in (1, 2, 3, 8, 16, 24):
    print(f"{n:2d} bit -> {2 ** n:,} pola".replace(",", " "))
