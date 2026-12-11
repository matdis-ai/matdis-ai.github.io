def fungsi_linear(n, a, b):
    return a * n + b

# Parameter fungsi
a = 2
b = 3

# Hitung nilai fungsi untuk n = 0 hingga 10
for n in range(11):
    print(f"f({n}) = {fungsi_linear(n, a, b)}")
