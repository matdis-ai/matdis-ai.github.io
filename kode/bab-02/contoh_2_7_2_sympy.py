from sympy import symbols
from sympy.logic.boolalg import (Not, Or, And, Implies,
                                 Equivalent, simplify_logic)
from sympy.logic.inference import satisfiable

p, q = symbols("p q")

# Penyederhanaan Contoh 2.7
f = Not(Or(p, And(Not(p), q)))
print("Sederhana:", simplify_logic(f))

# Ekuivalen?  f <-> g ekuivalen jika negasinya tidak terpenuhi
g = And(Not(p), Not(q))
print("f ekuivalen g:", not satisfiable(Not(Equivalent(f, g))))

# Konvers TIDAK ekuivalen dengan implikasi: SymPy memberi bukti
beda = Not(Equivalent(Implies(p, q), Implies(q, p)))
print("Contoh pembeda:", satisfiable(beda))
