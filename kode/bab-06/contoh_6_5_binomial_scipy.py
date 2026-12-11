from scipy.stats import binom

# n = 10 percobaan, p = 0,5 peluang sukses
n, p = 10, 0.5
x = 3                              # banyak sukses
peluang = binom.pmf(x, n, p)
print(f"P(tepat 3 sukses dari 10 percobaan) = {peluang:.4f}")
