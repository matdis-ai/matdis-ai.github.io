import numpy as np

A = np.array([[1, 2],
              [3, 4]])
B = np.array([[5, 6],
              [7, 8]])

print("Ordo A      :", A.shape)
print("A + B       :\n", A + B)
print("A - B       :\n", A - B)
print("3A          :\n", 3 * A)
print("AB          :\n", A @ B)
print("BA          :\n", B @ A)
print("A transpose :\n", A.T)
print("A^2         :\n", np.linalg.matrix_power(A, 2))
print("Identitas I2:\n", np.eye(2, dtype=int))
print("AB == BA ?  :", np.array_equal(A @ B, B @ A))
