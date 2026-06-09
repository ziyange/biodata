from pathlib import Path

import fitz


ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "assets" / "resume" / "张子扬18010535062简历.pdf"
OUT = ROOT / "tmp" / "resume"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(PDF)
    for i, page in enumerate(doc, start=1):
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        pix.save(OUT / f"final-resume-page-{i}.png")
    print(doc.page_count)


if __name__ == "__main__":
    main()
