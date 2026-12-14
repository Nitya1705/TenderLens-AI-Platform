"""Page-aware PDF text extraction service using PyPDF."""

from io import BytesIO
from dataclasses import dataclass
from pypdf import PdfReader


@dataclass
class ExtractedPDF:
    """Result of extracting text and metadata from a tender PDF."""

    page_count: int
    full_text: str
    pages: list[str]


def extract_pdf_text(file_bytes: bytes) -> ExtractedPDF:
    """Extract text page-by-page with [Page N] markers for grounded AI citations."""
    reader = PdfReader(BytesIO(file_bytes))
    pages: list[str] = []

    for index, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            pages.append(f"[Page {index}]\n{text}")
        else:
            pages.append(f"[Page {index}]\n(No selectable text detected on this page)")

    full_text = "\n\n".join(pages).strip()
    return ExtractedPDF(
        page_count=len(reader.pages),
        full_text=full_text,
        pages=pages,
    )
