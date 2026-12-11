# Pohon G (Gambar 8.17) sebagai (akar, kiri, kanan)
G = ("A", ("B", ("D", None, None), ("E", None, None)),
     ("C", None, ("F", None, None)))


def preorder(t):                         # akar, kiri, kanan
    if t is None:
        return []
    return [t[0]] + preorder(t[1]) + preorder(t[2])


def inorder(t):                          # kiri, akar, kanan
    if t is None:
        return []
    return inorder(t[1]) + [t[0]] + inorder(t[2])


def postorder(t):                        # kiri, kanan, akar
    if t is None:
        return []
    return postorder(t[1]) + postorder(t[2]) + [t[0]]


def tinggi(t):
    if t is None:
        return -1                        # pohon kosong
    return 1 + max(tinggi(t[1]), tinggi(t[2]))


print("Preorder :", preorder(G))
print("Inorder  :", inorder(G))
print("Postorder:", postorder(G))
print("Tinggi   :", tinggi(G))


# Pohon pencarian biner: sisipkan, lalu baca inorder
def sisip(t, x):
    if t is None:
        return (x, None, None)
    akar, kiri, kanan = t
    if x < akar:
        return (akar, sisip(kiri, x), kanan)
    return (akar, kiri, sisip(kanan, x))


T = None
for x in [8, 3, 10, 1, 6, 14, 4]:
    T = sisip(T, x)
print("BST inorder:", inorder(T), " tinggi:", tinggi(T))
