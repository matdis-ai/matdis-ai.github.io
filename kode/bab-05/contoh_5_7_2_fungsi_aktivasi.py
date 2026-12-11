import math

def tangga(z):
    return 1 if z > 0 else 0

def relu(z):
    return max(0, z)

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

print(" z | tangga | ReLU | sigmoid")
for z in [-2, -1, 0, 1, 2]:
    print(f"{z:2d} | {tangga(z):6d} | {relu(z):4d} | "
          f"{sigmoid(z):.3f}")

# Keluaran lapis pada Contoh 4.15: z = Wx + b = (1, -1)
z = [1, -1]
print("ReLU(z) =", [relu(t) for t in z])
