def rumus(n):
    return n * (n + 1) // 2          # rumus Contoh 5.12

def simulasi(max_n):
    print("Memeriksa 1 + 2 + ... + n = n(n + 1)/2\n")
    # Basis: n = 1
    S = 1
    print(f"Basis: n = 1, S(n) = {S}, rumus = {rumus(1)}")
    if S != rumus(1):
        print("Basis gagal.")
        return
    # Langkah: S(n) = S(n - 1) + n, lalu bandingkan dengan rumus
    for n in range(2, max_n + 1):
        S = S + n
        hasil = "cocok" if S == rumus(n) else "TIDAK cocok"
        print(f"n = {n}, S(n) = {S}, rumus = {rumus(n)}"
              f" -> {hasil}")
        if S != rumus(n):
            return
    print(f"\nRumus cocok untuk n = 1 sampai {max_n}.")

simulasi(10)
