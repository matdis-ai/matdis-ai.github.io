def setuju_ai(jawaban):
    return jawaban == "ya" or "Ya"       # versi asisten AI

def setuju_benar(jawaban):
    return jawaban == "ya" or jawaban == "Ya"

for j in ["ya", "Ya", "tidak"]:
    print(f"{j!r:8} AI: {bool(setuju_ai(j))!s:5}  "
          f"benar: {setuju_benar(j)}")
