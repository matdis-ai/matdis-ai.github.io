from math import perm

# Banyak fungsi dari A ke B adalah |B| ** |A|
A, B = 3, 2
print("Fungsi dari 3 unsur ke 2 unsur:", B ** A)
print("Yang injektif:", perm(B, A))        # 0, karena 3 > 2

# Gambar hitam-putih 3 x 3 piksel: 2**9 = 512 kemungkinan masukan.
# Model klasifikasi "ada garis / tidak ada garis" adalah fungsi
# dari 512 masukan ke 2 label.
masukan = 2 ** 9
banyak_model = 2 ** masukan
print("Banyak masukan:", masukan)
digit = len(str(banyak_model))
print("Banyak fungsi yang mungkin:", digit, "digit")
