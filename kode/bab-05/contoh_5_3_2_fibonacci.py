def fibonacci(n):
    # Kasus dasar: F(0) = 0 dan F(1) = 1
    if n == 0:
        return 0
    elif n == 1:
        return 1
    # Langkah rekursif: F(n) = F(n - 1) + F(n - 2)
    else:
        return fibonacci(n - 1) + fibonacci(n - 2)

for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")
