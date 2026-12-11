p_spam = 0.25          # P(S): peluang email adalah spam
p_h_spam = 0.50        # P(H|S): "hadiah" muncul di email spam
p_h_bukan = 0.10       # P(H|S'): "hadiah" di email bukan spam

# Peluang total kata "hadiah" muncul
p_h = p_h_spam * p_spam + p_h_bukan * (1 - p_spam)

# Teorema Bayes
p_spam_h = p_h_spam * p_spam / p_h
print(f"P(H)   = {p_h:.3f}")
print(f"P(S|H) = {p_spam_h:.3f}")
