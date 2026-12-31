"""重新生成中文字体子集(Noto Sans SC -> noto-sans-sc-subset.woff2)。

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
SRC_TTF = os.path.join(CACHE_DIR, "NotoSansSC[wght].ttf")
CHARS_TXT = os.path.join(CACHE_DIR, "chars.txt")
OUT = os.path.join(ROOT, "src", "assets", "fonts", "noto-sans-sc-subset.woff2")
URL = "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf"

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
    if not os.path.exists(SRC_TTF):
        print("下载 NotoSansSC 可变字体 ->", SRC_TTF)
        urllib.request.urlretrieve(URL, SRC_TTF)

    with open(CHARS_TXT, "w", encoding="utf-8") as fh:
        fh.write(text)

    subprocess.check_call(
        [
            sys.executable,
            "-m",
            "fontTools.subset",
            SRC_TTF,
            f"--text-file={CHARS_TXT}",
            "--flavor=woff2",
            f"--output-file={OUT}",
            "--layout-features=*",
            "--no-hinting",
        ]
    )
    print(f"已生成 {OUT}: {len(text)} 个字符, {os.path.getsize(OUT) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
