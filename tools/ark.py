# Kontaktkarta: python tools/ark.py <ut.jpg> <kolumner> <bredd> fil fil …
import sys
from PIL import Image
ut, k, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims = [i.resize((b, round(i.height * b / i.width)), Image.LANCZOS if b < i.width else Image.NEAREST) for i in ims]
h = max(i.height for i in ims); r = -(-len(ims) // k)
A = Image.new('RGB', (k * (b + 6), r * (h + 6)), (40, 30, 34))
for n, i in enumerate(ims): A.paste(i, ((n % k) * (b + 6), (n // k) * (h + 6)))
A.save(ut, quality=90)
