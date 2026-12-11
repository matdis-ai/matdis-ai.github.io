import numpy as np
import matplotlib.pyplot as plt

# Simulasi lemparan dadu
np.random.seed(42)   # hasil acak sama setiap kali dijalankan
dadu1 = np.random.randint(1, 7, 5000)
dadu2 = np.random.randint(1, 7, 5000)
jumlah_dadu = dadu1 + dadu2

# a. Peluang jumlah mata dadu sama dengan 8
frekuensi_8 = np.sum(jumlah_dadu == 8)
peluang_8 = frekuensi_8 / 5000
print("Peluang jumlah mata dadu sama dengan 8:", peluang_8)

# b. Visualisasi histogram
plt.hist(jumlah_dadu, bins=range(2, 14), edgecolor='white',
         color='#0F4C5C', align='left')
plt.title('Distribusi Frekuensi Jumlah Mata Dadu')
plt.xlabel('Jumlah Mata Dadu')
plt.ylabel('Frekuensi')
plt.show()
