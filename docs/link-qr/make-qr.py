# 명함용 QR 만들기 — pip install segno reportlab 후 `python make-qr.py`
# ★ 주소(URL)는 이미 인쇄된 명함에 들어 있다. 바꾸면 새 QR 이 되므로 명함을 다시 찍어야 한다.
#   링크를 넣고 빼는 일은 QR 이 아니라 scandi/link/index.html 에서 한다.
import segno
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

URL = "https://esstone.co.kr/link"
OUT = "eunsung-link-qr"
MODULE_MM = 0.7   # 점 하나 크기(벡터라 인쇄소에서 자유롭게 키우고 줄일 수 있다)
BORDER = 4        # 둘레 흰 여백(점 4개) — QR 규격의 최소값, 줄이지 말 것

qr = segno.make(URL, error="q", micro=False)   # 오류 복원 Q(약 25%) — 명함이 조금 긁혀도 읽힌다
print("version", qr.version, "error", qr.error, "modules", qr.symbol_size(border=0)[0])

rows = [list(r) for r in qr.matrix]
n = len(rows)

def runs(row):
    """한 줄에서 이어진 검은 점 묶음 (시작 칸, 길이)"""
    x = 0
    while x < n:
        if row[x]:
            x0 = x
            while x < n and row[x]:
                x += 1
            yield x0, x - x0
        else:
            x += 1

# SVG: 선(stroke)이 아니라 채운 면(fill)으로 그린다 — 일러스트레이터에서 크기를 바꿔도 모양이 변하지 않는다.
total = n + 2 * BORDER
d = "".join("M%d %dh%dv1h-%dz" % (BORDER + x0, BORDER + y, w, w) for y, row in enumerate(rows) for x0, w in runs(row))
size_mm = round(total * MODULE_MM, 2)
with open(OUT + ".svg", "w", encoding="utf-8", newline="\n") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n')
    f.write('<svg xmlns="http://www.w3.org/2000/svg" width="%smm" height="%smm" viewBox="0 0 %d %d" shape-rendering="crispEdges">' % (size_mm, size_mm, total, total))
    f.write('<title>EUNSUNG QR - %s</title><rect width="%d" height="%d" fill="#ffffff"/><path fill="#000000" d="%s"/></svg>\n' % (URL, total, total, d))
qr.save(OUT + ".png", scale=60, border=BORDER, dark="#000000", light="#ffffff")

# 인쇄용 PDF: 먹 1도(회색 색공간의 검정 = K100)로만 그린다. 배경은 칠하지 않는다(종이 흰색).
side = total * MODULE_MM * mm
c = canvas.Canvas(OUT + ".pdf", pagesize=(side, side))
c.setTitle("EUNSUNG QR - " + URL)
c.setFillGray(0)
u = MODULE_MM * mm
path = c.beginPath()   # 한 덩어리로 칠한다 — 칸 사이에 가는 흰 줄이 비치지 않는다
for y, row in enumerate(rows):
    for x0, w in runs(row):
        path.rect((BORDER + x0) * u, side - (BORDER + y + 1) * u, w * u, u)
c.drawPath(path, stroke=0, fill=1)
c.showPage()
c.save()
