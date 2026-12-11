def xor_encrypt_decrypt(text, key):
    return ''.join(chr(ord(c) ^ key) for c in text)

text = "Hello"
key = 3
encrypted = xor_encrypt_decrypt(text, key)
decrypted = xor_encrypt_decrypt(encrypted, key)

print("Encrypted:", encrypted)
print("Decrypted:", decrypted)
