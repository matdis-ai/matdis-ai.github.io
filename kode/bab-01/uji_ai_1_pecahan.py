from fractions import Fraction
import math

print(0.1 + 0.2 == 0.3)
print(repr(0.1 + 0.2))
print(math.isclose(0.1 + 0.2, 0.3))
print(Fraction(1, 10) + Fraction(2, 10) == Fraction(3, 10))
