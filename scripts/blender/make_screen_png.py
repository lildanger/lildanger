"""生成 OLED 屏贴图(Blender 建模脚本 build_rack.py 会引用它)。

用法: python scripts/blender/make_screen_png.py
输出: C:/Users/dange/AppData/Local/Temp/rack-screen.png
依赖: Pillow + Windows 自带 Consolas 字体
"""

from PIL import Image, ImageDraw, ImageFont

OUT = r"C:/Users/dange/AppData/Local/Temp/rack-screen.png"
W, H = 1024, 512

img = Image.new("RGB", (W, H), "#050607")
d = ImageDraw.Draw(img, "RGBA")
f_big = ImageFont.truetype(r"C:/Windows/Fonts/consolab.ttf", 92)
f_small = ImageFont.truetype(r"C:/Windows/Fonts/consola.ttf", 38)

d.text((56, 52), "LD-2026", font=f_big, fill=(255, 178, 36, 255))
d.text((60, 178), "AUDIO / CODE  ·  ON AIR", font=f_small, fill=(255, 178, 36, 150))
d.line([(56, 250), (968, 250)], fill=(255, 178, 36, 40), width=2)

base_y = 452
n = 24
for i in range(n):
    h = 36 + ((i * 53) % 150) + (12 if i % 3 == 0 else 0)
    x = 56 + i * 38
    col = (255, 110, 50, 235) if i >= n - 5 else (255, 178, 36, 220)
    d.rounded_rectangle([x, base_y - h, x + 22, base_y], radius=3, fill=col)

for i in range(0, 9):
    x = 56 + i * 114
    d.line([(x, 462), (x, 470)], fill=(255, 178, 36, 90), width=2)

img.save(OUT)
print("screen png ->", OUT)
