import string

TEBAKAN_PER_DETIK = 10 ** 10      # asumsi penyerang dengan GPU
DETIK_PER_TAHUN = 365.25 * 24 * 3600

def lama(n_pola):
    detik = n_pola / TEBAKAN_PER_DETIK
    if detik < 3600:
        teks = f"{detik:.4f} detik"
    elif detik < DETIK_PER_TAHUN:
        teks = f"{detik / 3600:.1f} jam"
    else:
        tahun = round(detik / DETIK_PER_TAHUN)
        return f"{tahun:,} tahun".replace(",", ".")
    return teks.replace(".", ",")          # koma desimal

simbol = string.ascii_letters + string.digits   # a-z, A-Z, 0-9
kasus = [("PIN 6 digit", 10 ** 6),
         ("sandi 8 karakter", len(simbol) ** 8),
         ("sandi 12 karakter", len(simbol) ** 12),
         ("5 kata acak dari 7776", 7776 ** 5)]
print("Banyak simbol:", len(simbol))
for nama, n in kasus:
    print(f"{nama:22s} {n:.2e} pola, habis dalam {lama(n)}")

# Aturan kata sandi sebagai proposisi (Bab 2):
# p: panjang >= 12, q: ada angka, r: ada huruf besar
# Diterima jika p dan (q atau r)
def diterima(s):
    p = len(s) >= 12
    q = any(c.isdigit() for c in s)
    r = any(c.isupper() for c in s)
    return p and (q or r)

for s in ["Matdis2026", "jalanjalankepasar", "JalanJalanKePasar"]:
    print(f"{s:17s} -> {diterima(s)}")
