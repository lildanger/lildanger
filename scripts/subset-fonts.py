"""重新生成中文字体子集(Noto Sans SC + Noto Serif SC)。

新增中文文案后运行一次:
    npm run fonts
需要: Python 3 + fonttools + brotli (pip install fonttools brotli)
"""

import glob
import os
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(ROOT, ".font-cache")
CHARS_TXT = os.path.join(CACHE_DIR, "chars.txt")

FONTS = [
    {
        "ttf": os.path.join(CACHE_DIR, "NotoSansSC[wght].ttf"),
        "url": "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",
        "out": os.path.join(ROOT, "src", "assets", "fonts", "noto-sans-sc-subset.woff2"),
    },
    {
        "ttf": os.path.join(CACHE_DIR, "NotoSerifSC[wght].ttf"),
        "url": "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
        "out": os.path.join(ROOT, "src", "assets", "fonts", "noto-serif-sc-subset.woff2"),
        # 只用于标题、只需要 600 一档:实例化成静态字重后再子集,体积从 246KB 降到 ~130KB
        "instance": 600,
    },
]

ASCII = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?()[]{}+-=/%&@#$*'\"<>|~^_\\`"
PUNCT = "，。、；：！？「」『』（）【】《》〈〉—…·“”‘’～＋－＝￥©®℃°×÷→←↑↓◆▸▶■●○★"


def main() -> None:
    chars = set()
    for pattern in ("src/**/*.tsx", "src/**/*.ts", "src/index.css", "index.html"):
        for path in glob.glob(os.path.join(ROOT, pattern), recursive=True):
            with open(path, encoding="utf-8") as fh:
                chars.update(fh.read())
    chars.update(ASCII)
    chars.update(PUNCT)
    text = "".join(sorted(c for c in chars if c not in "\r\n\t"))

    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(CHARS_TXT, "w", encoding="utf-8") as fh:
        fh.write(text)

    for font in FONTS:
        if not os.path.exists(font["ttf"]):
            print("下载", os.path.basename(font["ttf"]), "->", font["ttf"])
            urllib.request.urlretrieve(font["url"], font["ttf"])
        ttf = font["ttf"]
        weight = font.get("instance")
        if weight:
            from fontTools.ttLib import TTFont
            from fontTools.varLib.instancer import instantiateVariableFont

            inst = ttf.replace("[wght].ttf", f"-{weight}.ttf")
            if not os.path.exists(inst):
                vf = TTFont(ttf)
                instantiateVariableFont(vf, {"wght": weight}, inplace=True)
                vf.save(inst)
            ttf = inst
        subprocess.check_call(
            [
                sys.executable,
                "-m",
                "fontTools.subset",
                ttf,
                f"--text-file={CHARS_TXT}",
                "--flavor=woff2",
                f"--output-file={font['out']}",
                "--layout-features=*",
                "--no-hinting",
            ]
        )
        print(f"已生成 {font['out']}: {len(text)} 个字符, {os.path.getsize(font['out']) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
