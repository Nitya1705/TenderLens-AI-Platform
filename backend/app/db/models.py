"""SQLAlchemy ORM models for tender documents, AI analyses, and chat Q&A history."""

from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    DateTime,
    ForeignKey,
    JSON,
)
from sqlalchemy.orm import relationship

from app.db.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TenderDocument(Base):
    """Represents an uploaded or sample tender PDF and its extracted text."""

    __tablename__ = "tender_documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    title = Column(String(500), nullable=False, default="Untitled Tender")
    issuing_authority = Column(String(255), nullable=True)
    reference_number = Column(String(120), nullable=True)
    category = Column(String(120), nullable=True, default="General Procurement")
    file_path = Column(String(500), nullable=True)
    file_size_bytes = Column(Integer, nullable=False, default=0)
    page_count = Column(Integer, nullable=False, default=0)
    raw_text = Column(Text, nullable=False, default="")
    status = Column(String(40), nullable=False, default="pending")
    ai_provider = Column(String(40), nullable=False, default="gemini")
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    analysis = relationship(
        "TenderAnalysis",
        back_populates="tender",
        uselist=False,
        cascade="all, delete-orphan",
    )
    chat_messages = relationship(
        "TenderChatMessage",
        back_populates="tender",
        order_by="TenderChatMessage.created_at",
        cascade="all, delete-orphan",
    )


class TenderAnalysis(Base):
    """Structured procurement extraction, risk audit, and decision brief for a tender."""

    __tablename__ = "tender_analyses"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(Integer, ForeignKey("tender_documents.id", ondelete="CASCADE"), unique=True, nullable=False)

    # 1. What work is being offered?
    work_summary = Column(Text, nullable=False, default="")
    plain_english_brief = Column(Text, nullable=False, default="")
    scope_highlights = Column(JSON, nullable=False, default=list)

    # 2. Estimated project value
    estimated_value = Column(String(150), nullable=False, default="Not specified")
    estimated_value_numeric = Column(Float, nullable=True)
    currency = Column(String(20), nullable=False, default="INR")

    # 3. Earnest Money Deposit (EMD)
    emd_amount = Column(String(150), nullable=False, default="Not specified")
    emd_exemption_notes = Column(Text, nullable=False, default="")

    # 4. Submission deadline & key dates
    submission_deadline = Column(String(120), nullable=False, default="Not specified")
    submission_deadline_iso = Column(String(60), nullable=True)
    pre_bid_date = Column(String(120), nullable=True)
    bid_validity_days = Column(String(80), nullable=True)
    completion_period = Column(String(120), nullable=True)

    # 5. Eligibility requirements (list of dicts with id, title, category, detail, met)
    eligibility_criteria = Column(JSON, nullable=False, default=list)

    # 6. Required documents (list of dicts with id, name, mandatory, notes, ready)
    required_documents = Column(JSON, nullable=False, default=list)

    # 7. Potential risks / disqualification factors
    # list of dicts: {id, title, severity, clause_reference, explanation, mitigation}
    risk_flags = Column(JSON, nullable=False, default=list)

    # Decision-support synthesis
    go_no_go_score = Column(Integer, nullable=False, default=70)
    go_no_go_verdict = Column(String(80), nullable=False, default="Conditional Go")
    decision_rationale = Column(Text, nullable=False, default="")
    payment_terms = Column(Text, nullable=False, default="")
    recommended_questions = Column(JSON, nullable=False, default=list)

    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    tender = relationship("TenderDocument", back_populates="analysis")


class TenderChatMessage(Base):
    """Stores interactive Q&A messages between the bidder and TenderLens AI."""

    __tablename__ = "tender_chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    tender_id = Column(Integer, ForeignKey("tender_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(String(20), nullable=False)  # 'user' | 'assistant'
    content = Column(Text, nullable=False)
    citations = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    tender = relationship("TenderDocument", back_populates="chat_messages")
