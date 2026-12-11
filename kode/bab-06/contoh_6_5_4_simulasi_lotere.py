import numpy as np

# Parameter lotere
total_tiket = 1000
tiket_dimiliki = 10
simulasi = 10000

# a. Simulasi lotere
np.random.seed(42)   # hasil acak sama setiap kali dijalankan
hasil = np.random.choice([0, 1], size=(simulasi, tiket_dimiliki),
                         p=[999/1000, 1/1000])
menang_minimal_sekali = np.sum(np.any(hasil == 1, axis=1))

# b. Peluang menang minimal sekali
peluang_menang = menang_minimal_sekali / simulasi
print("Peluang memenangkan lotere minimal sekali:",
      peluang_menang)
