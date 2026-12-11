def simulasi_geometri(max_n, r):
    print(f"Memeriksa S(n) = (1 - r^n)/(1 - r) untuk r = {r}\n")
    S = 0
    for n in range(1, max_n + 1):
        S = S + r ** (n - 1)       # S(n) = S(n - 1) + r^(n-1)
        rumus = (1 - r ** n) / (1 - r)
        hasil = "cocok" if S == rumus else "TIDAK cocok"
        print(f"n = {n}, S(n) = {S}, rumus = {rumus}"
              f" -> {hasil}")
        if S != rumus:
            return
    print(f"\nRumus cocok untuk n = 1 sampai {max_n}.")

simulasi_geometri(10, 2)
