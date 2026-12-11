from scipy.stats import binom
import matplotlib.pyplot as plt

# Parameter
n = 8           # banyak lemparan
p = 0.5         # peluang sisi gambar

# a. Peluang muncul tepat 5 kali sisi gambar
prob_tepat_5 = binom.pmf(5, n, p)
print("Peluang muncul tepat 5 kali sisi gambar:", prob_tepat_5)

# b. Visualisasi peluang
x = range(0, n+1)
y = binom.pmf(x, n, p)
plt.bar(x, y, color='#0F4C5C')
plt.title('Distribusi Binomial')
plt.xlabel('Jumlah Sukses')
plt.ylabel('Peluang')
plt.show()
