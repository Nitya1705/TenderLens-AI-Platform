"""FastAPI routes for TenderLens AI document upload, analysis, checklists, samples, and AI Q&A."""

import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Header, HTTPException, UploadFile, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import ACTIVE_DB_DIALECT, DB_FALLBACK_REASON, get_db
from app.db.models import TenderAnalysis, TenderChatMessage, TenderDocument
from app.schemas.tender import (
    ApiKeyTestRequest,
    ChatRequest,
    ChecklistToggleRequest,
    HealthResponse,
    TenderChatMessageRead,
    TenderDetailRead,
    TenderSummaryRead,
)
from app.services.gemini_analyzer import (
    analyze_tender_document,
    answer_tender_question,
    test_gemini_connection,
)
from app.services.pdf_extractor import extract_pdf_text
from app.services.sample_tenders import SAMPLE_TENDERS

router = APIRouter(prefix="/api", tags=["TenderLens AI"])

MAX_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB


def _build_summary(tender: TenderDocument) -> TenderSummaryRead:
    analysis = tender.analysis
    high_risks = 0
    if analysis and isinstance(analysis.risk_flags, list):
        high_risks = sum(1 for r in analysis.risk_flags if isinstance(r, dict) and r.get("severity") == "high")

    return TenderSummaryRead(
        id=tender.id,
        filename=tender.filename,
        title=tender.title,
        issuing_authority=tender.issuing_authority,
        reference_number=tender.reference_number,
        category=tender.category,
        file_size_bytes=tender.file_size_bytes,
        page_count=tender.page_count,
        status=tender.status,
        ai_provider=tender.ai_provider,
        created_at=tender.created_at,
        go_no_go_score=analysis.go_no_go_score if analysis else None,
        go_no_go_verdict=analysis.go_no_go_verdict if analysis else None,
        estimated_value=analysis.estimated_value if analysis else None,
        emd_amount=analysis.emd_amount if analysis else None,
        submission_deadline=analysis.submission_deadline if analysis else None,
        high_risk_count=high_risks,
    )


def _persist_analysis(db: Session, tender: TenderDocument, parsed: dict, provider: str) -> TenderAnalysis:
    tender.title = parsed["title"]
    tender.issuing_authority = parsed["issuing_authority"]
    tender.reference_number = parsed["reference_number"]
    tender.category = parsed["category"]
    tender.ai_provider = provider
    tender.status = "completed"
    tender.error_message = None

    analysis_fields = {
        "work_summary": parsed["work_summary"],
        "plain_english_brief": parsed["plain_english_brief"],
        "scope_highlights": parsed["scope_highlights"],
        "estimated_value": parsed["estimated_value"],
        "estimated_value_numeric": parsed["estimated_value_numeric"],
        "currency": parsed["currency"],
        "emd_amount": parsed["emd_amount"],
        "emd_exemption_notes": parsed["emd_exemption_notes"],
        "submission_deadline": parsed["submission_deadline"],
        "submission_deadline_iso": parsed["submission_deadline_iso"],
        "pre_bid_date": parsed["pre_bid_date"],
        "bid_validity_days": parsed["bid_validity_days"],
        "completion_period": parsed["completion_period"],
        "eligibility_criteria": parsed["eligibility_criteria"],
        "required_documents": parsed["required_documents"],
        "risk_flags": parsed["risk_flags"],
        "go_no_go_score": parsed["go_no_go_score"],
        "go_no_go_verdict": parsed["go_no_go_verdict"],
        "decision_rationale": parsed["decision_rationale"],
        "payment_terms": parsed["payment_terms"],
        "recommended_questions": parsed["recommended_questions"],
    }

    if tender.analysis:
        for key, value in analysis_fields.items():
            setattr(tender.analysis, key, value)
        analysis = tender.analysis
    else:
        analysis = TenderAnalysis(tender_id=tender.id, **analysis_fields)
        db.add(analysis)

    db.commit()
    db.refresh(tender)
    return analysis


@router.get("/health", response_model=HealthResponse)
def health_check(
    db: Session = Depends(get_db),
    x_gemini_api_key: Optional[str] = Header(default=None),
    x_gemini_model: Optional[str] = Header(default=None),
):
    """Report backend, database dialect, and Gemini AI readiness."""
    db_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False

    has_gemini = bool((x_gemini_api_key or settings.GEMINI_API_KEY).strip())
    return HealthResponse(
        status="ok",
        app_name=settings.APP_NAME,
        version=settings.APP_VERSION,
        database_dialect=ACTIVE_DB_DIALECT,
        database_connected=db_ok,
        database_note=DB_FALLBACK_REASON,
        gemini_configured=has_gemini,
        gemini_model=(x_gemini_model or settings.GEMINI_MODEL),
    )


@router.get("/samples")
def list_samples():
    """List built-in realistic tender scenarios for 1-click interactive exploration."""
    return [
        {
            "key": key,
            "filename": item["filename"],
            "title": item["title"],
            "issuing_authority": item["issuing_authority"],
            "category": item["category"],
            "estimated_value": item["analysis"]["estimated_value"],
            "emd_amount": item["analysis"]["emd_amount"],
            "go_no_go_score": item["analysis"]["go_no_go_score"],
            "go_no_go_verdict": item["analysis"]["go_no_go_verdict"],
        }
        for key, item in SAMPLE_TENDERS.items()
    ]


@router.post("/samples/{sample_key}", response_model=TenderDetailRead, status_code=status.HTTP_201_CREATED)
def load_sample_tender(sample_key: str, db: Session = Depends(get_db)):
    """Load a realistic sample tender into the database for interactive analysis."""
    sample = SAMPLE_TENDERS.get(sample_key)
    if not sample:
        raise HTTPException(status_code=404, detail="Sample tender not found.")

    tender = TenderDocument(
        filename=sample["filename"],
        title=sample["title"],
        issuing_authority=sample["issuing_authority"],
        reference_number=sample["reference_number"],
        category=sample["category"],
        file_path=None,
        file_size_bytes=len(sample["raw_text"].encode("utf-8")),
        page_count=sample["page_count"],
        raw_text=sample["raw_text"],
        status="completed",
        ai_provider="sample-curated",
    )
    db.add(tender)
    db.flush()

    analysis = TenderAnalysis(tender_id=tender.id, **sample["analysis"])
    db.add(analysis)
    db.commit()
    db.refresh(tender)
    return tender


@router.get("/tenders", response_model=list[TenderSummaryRead])
def list_tenders(db: Session = Depends(get_db)):
    """List all uploaded and sample tenders sorted by most recent."""
    tenders = db.query(TenderDocument).order_by(TenderDocument.created_at.desc()).all()
    return [_build_summary(t) for t in tenders]


@router.post("/tenders/upload", response_model=TenderDetailRead, status_code=status.HTTP_201_CREATED)
async def upload_tender_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    x_gemini_api_key: Optional[str] = Header(default=None),
    x_gemini_model: Optional[str] = Header(default=None),
):
    """Upload a tender PDF, extract page-numbered text, and run AI procurement analysis."""
    filename = file.filename or "tender.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF (.pdf) tender documents are supported.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="PDF exceeds 25 MB upload limit.")

    try:
        extracted = extract_pdf_text(file_bytes)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not read PDF file: {exc}") from exc

    if not extracted.full_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No selectable text could be extracted from this PDF. Please upload a text-based PDF.",
        )

    safe_name = f"{uuid.uuid4().hex}_{Path(filename).name}"
    dest_path = settings.UPLOAD_DIR / safe_name
    dest_path.write_bytes(file_bytes)

    tender = TenderDocument(
        filename=Path(filename).name,
        title=Path(filename).stem.replace("_", " ").replace("-", " "),
        file_path=str(dest_path),
        file_size_bytes=len(file_bytes),
        page_count=extracted.page_count,
        raw_text=extracted.full_text,
        status="analyzing",
    )
    db.add(tender)
    db.commit()
    db.refresh(tender)

    parsed, provider = analyze_tender_document(
        raw_text=extracted.full_text,
        filename=tender.filename,
        api_key_override=x_gemini_api_key,
        model_override=x_gemini_model,
    )
    _persist_analysis(db, tender, parsed, provider)
    return tender


@router.get("/tenders/{tender_id}", response_model=TenderDetailRead)
def get_tender_detail(tender_id: int, db: Session = Depends(get_db)):
    """Retrieve complete tender extraction, risks, checklists, and chat history."""
    tender = db.query(TenderDocument).filter(TenderDocument.id == tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found.")
    return tender


@router.post("/tenders/{tender_id}/reanalyze", response_model=TenderDetailRead)
def reanalyze_tender(
    tender_id: int,
    db: Session = Depends(get_db),
    x_gemini_api_key: Optional[str] = Header(default=None),
    x_gemini_model: Optional[str] = Header(default=None),
):
    """Re-run Gemini AI extraction on an existing tender document."""
    tender = db.query(TenderDocument).filter(TenderDocument.id == tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found.")

    parsed, provider = analyze_tender_document(
        raw_text=tender.raw_text,
        filename=tender.filename,
        api_key_override=x_gemini_api_key,
        model_override=x_gemini_model,
    )
    _persist_analysis(db, tender, parsed, provider)
    return tender


@router.patch("/tenders/{tender_id}/checklist", response_model=TenderDetailRead)
def toggle_checklist_item(
    tender_id: int,
    payload: ChecklistToggleRequest,
    db: Session = Depends(get_db),
):
    """Toggle completion state on an eligibility requirement or required document."""
    tender = db.query(TenderDocument).filter(TenderDocument.id == tender_id).first()
    if not tender or not tender.analysis:
        raise HTTPException(status_code=404, detail="Tender analysis not found.")

    analysis = tender.analysis
    if payload.item_type == "eligibility":
        updated = []
        found = False
        for item in analysis.eligibility_criteria or []:
            copy = dict(item)
            if copy.get("id") == payload.item_id:
                copy["met"] = payload.checked
                found = True
            updated.append(copy)
        if not found:
            raise HTTPException(status_code=404, detail="Eligibility item not found.")
        analysis.eligibility_criteria = updated
    else:
        updated = []
        found = False
        for item in analysis.required_documents or []:
            copy = dict(item)
            if copy.get("id") == payload.item_id:
                copy["ready"] = payload.checked
                found = True
            updated.append(copy)
        if not found:
            raise HTTPException(status_code=404, detail="Document checklist item not found.")
        analysis.required_documents = updated

    db.commit()
    db.refresh(tender)
    return tender


@router.post("/tenders/{tender_id}/chat", response_model=list[TenderChatMessageRead])
def chat_with_tender(
    tender_id: int,
    payload: ChatRequest,
    db: Session = Depends(get_db),
    x_gemini_api_key: Optional[str] = Header(default=None),
    x_gemini_model: Optional[str] = Header(default=None),
):
    """Ask TenderLens AI a question grounded in the tender PDF text."""
    tender = db.query(TenderDocument).filter(TenderDocument.id == tender_id).first()
    if not tender or not tender.analysis:
        raise HTTPException(status_code=404, detail="Tender analysis not found.")

    user_msg = TenderChatMessage(
        tender_id=tender.id,
        role="user",
        content=payload.question.strip(),
        citations=[],
    )
    db.add(user_msg)
    db.flush()

    history = [{"role": m.role, "content": m.content} for m in tender.chat_messages]
    analysis_snapshot = {
        "title": tender.title,
        "issuing_authority": tender.issuing_authority,
        "estimated_value": tender.analysis.estimated_value,
        "emd_amount": tender.analysis.emd_amount,
        "emd_exemption_notes": tender.analysis.emd_exemption_notes,
        "submission_deadline": tender.analysis.submission_deadline,
        "payment_terms": tender.analysis.payment_terms,
        "eligibility_criteria": tender.analysis.eligibility_criteria,
        "required_documents": tender.analysis.required_documents,
        "risk_flags": tender.analysis.risk_flags,
    }

    answer_text, citations = answer_tender_question(
        question=payload.question.strip(),
        raw_text=tender.raw_text,
        analysis_snapshot=analysis_snapshot,
        history=history,
        api_key_override=x_gemini_api_key,
        model_override=x_gemini_model,
    )

    ai_msg = TenderChatMessage(
        tender_id=tender.id,
        role="assistant",
        content=answer_text,
        citations=citations,
    )
    db.add(ai_msg)
    db.commit()

    return (
        db.query(TenderChatMessage)
        .filter(TenderChatMessage.tender_id == tender.id)
        .order_by(TenderChatMessage.created_at)
        .all()
    )


@router.delete("/tenders/{tender_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tender(tender_id: int, db: Session = Depends(get_db)):
    """Delete a tender analysis and any stored PDF file."""
    tender = db.query(TenderDocument).filter(TenderDocument.id == tender_id).first()
    if not tender:
        raise HTTPException(status_code=404, detail="Tender not found.")

    if tender.file_path:
        path = Path(tender.file_path)
        if path.exists():
            path.unlink(missing_ok=True)

    db.delete(tender)
    db.commit()


@router.post("/ai/test")
def verify_gemini_key(payload: ApiKeyTestRequest):
    """Test connectivity and authentication for a Gemini API key."""
    ok, message = test_gemini_connection(payload.api_key, payload.model)
    return {"ok": ok, "message": message}
