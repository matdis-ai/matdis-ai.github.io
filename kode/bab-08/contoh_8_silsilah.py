from binarytree import Node

# Membuat struktur pohon keluarga
root = Node("Kakek")
root.left = Node("Ayah")
root.right = Node("Paman")

root.left.left = Node("Saya")
root.left.right = Node("Adik")

root.right.left = Node("Sepupu A")
root.right.right = Node("Sepupu B")

# Menampilkan pohon keluarga
print("Struktur Silsilah Keluarga:")
print(root)
