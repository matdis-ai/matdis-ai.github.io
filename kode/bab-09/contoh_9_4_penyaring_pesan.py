from fractions import Fraction as F

# Data latih: setiap pesan diubah menjadi himpunan kata (Bab 3)
penipuan = [
    "selamat anda menang hadiah klik link berikut",
    "paket anda tertahan unduh apk ini lalu klik lacak",
    "undangan pernikahan kami silakan buka apk",
    "klaim hadiah saldo gratis klik sekarang",
]
aman = [
    "besok kuliah dimulai jam delapan",
    "jangan lupa kerja kelompok besok sore",
    "klik tautan zoom yang dibagikan dosen",
    "ibu sudah transfer uang kos bulan ini",
    "rapat himpunan dipindah ke besok pagi",
    "tugas matdis dikumpulkan lewat elearning",
]
fitur = ["klik", "hadiah", "apk", "besok"]
P = [set(p.split()) for p in penipuan]
A = [set(p.split()) for p in aman]

def peluang_kata(kata, kelas):
    # P(kata | kelas), penghalusan Laplace: (n + 1) / (N + 2)
    n = sum(kata in pesan for pesan in kelas)
    return F(n + 1, len(kelas) + 2)

def peluang_penipuan(pesan):
    kata = set(pesan.split())
    skor_p = F(len(P), len(P) + len(A))     # P(penipuan)
    skor_a = F(len(A), len(P) + len(A))     # P(aman)
    for k in fitur:
        if k in kata:               # hanya kata yang muncul
            skor_p *= peluang_kata(k, P)
            skor_a *= peluang_kata(k, A)
    return skor_p / (skor_p + skor_a)       # teorema Bayes

for k in fitur:
    print(f"{k:7s} P(k|penipuan) = {str(peluang_kata(k, P)):4s}"
          f"  P(k|aman) = {peluang_kata(k, A)}")

uji = ["klik link ini untuk ambil hadiah",
       "besok kuliah jam 8 jangan lupa klik link zoom"]
for pesan in uji:
    p = peluang_penipuan(pesan)
    label = "PENIPUAN" if p > F(1, 2) else "aman"
    nilai = f"{float(p):.2f}".replace(".", ",")
    print(pesan)
    print(f"  -> {p} = {nilai}  {label}")
