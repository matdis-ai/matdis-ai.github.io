from sympy import symbols
from sympy.logic import SOPform, POSform, simplify_logic
from sympy.logic.boolalg import And, Or, Not

x, y, z = symbols("x y z")

# Fungsi mayoritas dari mintermnya: m3, m5, m6, m7
minterm = [[0, 1, 1], [1, 0, 1], [1, 1, 0], [1, 1, 1]]
print("SOP minimum:", SOPform([x, y, z], minterm))
print("POS minimum:", POSform([x, y, z], minterm))

# Contoh 7.7: (x + y)(x' + y)
contoh_7_7 = And(Or(x, y), Or(Not(x), y))
print("Contoh 7.7 :", simplify_logic(contoh_7_7))

# Contoh 7.10: f = xy' + y', g = x + y
f = Or(And(x, Not(y)), Not(y))
g = Or(x, y)
print("f          :", simplify_logic(f))
print("f + g      :", simplify_logic(Or(f, g)))
print("f . g      :", simplify_logic(And(f, g)))
