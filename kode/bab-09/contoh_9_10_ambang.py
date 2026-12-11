# (peluang penipuan menurut penyaring, label sebenarnya)
pesan = [
    (0.95, "penipuan"), (0.88, "penipuan"), (0.62, "penipuan"),
    (0.55, "aman"), (0.37, "aman"), (0.12, "aman"),
]

for ambang in [0.5, 0.8]:
    # dicap penipuan jika peluangnya paling sedikit sebesar ambang
    pos_palsu = sum(1 for p, y in pesan
                    if p >= ambang and y == "aman")
    neg_palsu = sum(1 for p, y in pesan
                    if p < ambang and y == "penipuan")
    print(f"ambang {ambang}: positif palsu {pos_palsu}, "
          f"negatif palsu {neg_palsu}")
