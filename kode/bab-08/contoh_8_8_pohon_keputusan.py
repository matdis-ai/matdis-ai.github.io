# Pohon keputusan pengajuan pinjaman.
# Simpul dalam: (pertanyaan, cabang_ya, cabang_tidak).
# Daun: string keputusan.
pohon = ("penghasilan",
         ("riwayat baik",
          "setujui",
          ("pinjaman < 10 jt", "setujui", "tolak")),
         "tolak")


def klasifikasi(t, data):
    jalur = []
    while not isinstance(t, str):        # selama belum di daun
        tanya, ya, tidak = t
        jawab = data[tanya]
        jalur.append(f"{tanya} {'ya' if jawab else 'tidak'}")
        t = ya if jawab else tidak
    return t, jalur


pemohon = {
    "Rina": {"penghasilan": True,
             "riwayat baik": False,
             "pinjaman < 10 jt": True},
    "Dodi": {"penghasilan": False},
}
for nama, data in pemohon.items():
    hasil, jalur = klasifikasi(pohon, data)
    print(f"{nama}: {hasil}")
    print("  jalur: " + "; ".join(jalur))


def aturan(t, syarat=()):
    """Setiap lintasan akar-daun menjadi satu aturan."""
    if isinstance(t, str):
        return ["JIKA " + ", ".join(syarat) + "\n  MAKA " + t]
    tanya, ya, tidak = t
    return (aturan(ya, syarat + (tanya + " ya",))
            + aturan(tidak, syarat + (tanya + " tidak",)))


for a in aturan(pohon):
    print(a)
