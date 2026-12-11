# Peluang menang minimal sekali dengan 10 tiket dari 1000 tiket,
# jika setiap tiket berpeluang menang 1/1000 secara bebas
p_kalah_semua = (999 / 1000) ** 10
print(f"Hitungan teori: {1 - p_kalah_semua:.5f}")
