from pathlib import Path

import fitz


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source" / "original-resume.pdf"
OUT = ROOT / "tmp" / "resume"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(SRC)
    text_parts = []
    for page_index, page in enumerate(doc, start=1):
        text_parts.append(f"\n--- PAGE {page_index} ---\n")
        text_parts.append(page.get_text("text"))
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        pix.save(OUT / f"original-page-{page_index}.png")
        for image_index, image in enumerate(page.get_images(full=True), start=1):
            xref = image[0]
            data = doc.extract_image(xref)
            ext = data.get("ext", "png")
            (OUT / f"original-image-{page_index}-{image_index}.{ext}").write_bytes(data["image"])
    (OUT / "original-text.txt").write_text("".join(text_parts), encoding="utf-8")
    print(f"pages={doc.page_count}")
    print(f"wrote={OUT}")


if __name__ == "__main__":
    main()
