"""Tests for TenderLens AI FastAPI backend, PDF extraction, checklist, and AI chat."""

import os
from pathlib import Path
import sys

# Ensure backend directory is importable and force SQLite in isolated test runs
BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))
os.environ["DATABASE_URL"] = f"sqlite:///{(BACKEND_DIR / 'test_tenderlens.db').as_posix()}"

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.db.database import Base, engine  # noqa: E402


def _make_sample_pdf_bytes(text: str) -> bytes:
    """Build a minimal valid single-page PDF containing selectable text."""
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    lines = escaped.splitlines()
    text_ops = ["BT", "/F1 11 Tf", "50 750 Td"]
    for idx, line in enumerate(lines):
        if idx > 0:
            text_ops.append("0 -16 Td")
        text_ops.append(f"({line}) Tj")
    text_ops.append("ET")
    stream = "\n".join(text_ops).encode("latin-1", errors="replace")

    objs = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
        f"4 0 obj << /Length {len(stream)} >> stream\n".encode("ascii") + stream + b"\nendstream endobj\n",
        b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objs:
        offsets.append(len(pdf))
        pdf.extend(obj)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("ascii"))
    for off in offsets:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(f"trailer << /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii"))
    return bytes(pdf)


def setup_module():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def teardown_module():
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    test_db = BACKEND_DIR / "test_tenderlens.db"
    if test_db.exists():
        test_db.unlink(missing_ok=True)


def test_health_and_samples():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["database_connected"] is True

        samples_res = client.get("/api/samples")
        assert samples_res.status_code == 200
        assert len(samples_res.json()) == 3


def test_load_sample_checklist_and_chat():
    with TestClient(app) as client:
        load_res = client.post("/api/samples/smart-solar-highway")
        assert load_res.status_code == 201
        tender = load_res.json()
        tender_id = tender["id"]
        assert tender["analysis"]["estimated_value"] == "INR 14.80 Crore"
        assert len(tender["analysis"]["eligibility_criteria"]) >= 3

        # Toggle an eligibility checkbox
        first_elig_id = tender["analysis"]["eligibility_criteria"][0]["id"]
        patch_res = client.patch(
            f"/api/tenders/{tender_id}/checklist",
            json={"item_type": "eligibility", "item_id": first_elig_id, "checked": True},
        )
        assert patch_res.status_code == 200
        assert patch_res.json()["analysis"]["eligibility_criteria"][0]["met"] is True

        # Ask AI Q&A
        chat_res = client.post(
            f"/api/tenders/{tender_id}/chat",
            json={"question": "What is the EMD exemption rule?"},
        )
        assert chat_res.status_code == 200
        msgs = chat_res.json()
        assert len(msgs) == 2
        assert msgs[1]["role"] == "assistant"
        assert len(msgs[1]["content"]) > 10


def test_pdf_upload_and_delete():
    sample_text = (
        "Municipal Water Pipeline Rehabilitation Tender\n"
        "NIT No: MWP-2026-99\n"
        "Issuing Authority: City Water Board\n"
        "Estimated Value: INR 6.40 Crore\n"
        "EMD: INR 6,40,000 via Bank Guarantee\n"
        "Submission Deadline: 25 January 2027 at 4:00 PM\n"
        "Eligibility: Turnover >= INR 5 Crore and 5 years experience in pipeline works.\n"
        "Penalty: Liquidated damages @ 0.5% per week if delayed."
    )
    pdf_bytes = _make_sample_pdf_bytes(sample_text)

    with TestClient(app) as client:
        upload_res = client.post(
            "/api/tenders/upload",
            files={"file": ("water_pipeline_tender.pdf", pdf_bytes, "application/pdf")},
        )
        assert upload_res.status_code == 201
        data = upload_res.json()
        assert data["page_count"] == 1
        assert data["status"] == "completed"
        assert data["analysis"] is not None
        assert "6.40" in data["analysis"]["estimated_value"]

        del_res = client.delete(f"/api/tenders/{data['id']}")
        assert del_res.status_code == 204
