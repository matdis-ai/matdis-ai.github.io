# Sistem pakar mini: diagnosis motor yang tidak mau menyala.
# Aturan: (himpunan syarat, kesimpulan)
aturan = [
    ({"lampu mati", "klakson mati"}, "aki lemah"),
    ({"aki lemah"}, "isi ulang aki"),
    ({"bensin habis"}, "isi bensin"),
    ({"aki lemah", "starter berbunyi"}, "periksa busi"),
]
fakta = {"lampu mati", "klakson mati"}

# Penalaran maju: terapkan modus ponens sampai tak ada fakta baru
berubah = True
while berubah:
    berubah = False
    for syarat, hasil in aturan:
        if syarat <= fakta and hasil not in fakta:
            print(f"{' + '.join(sorted(syarat))} -> {hasil}")
            fakta.add(hasil)
            berubah = True
print("Fakta akhir:")
for f in sorted(fakta):
    print(" -", f)
