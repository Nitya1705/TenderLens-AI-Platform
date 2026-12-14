"""Pydantic schemas for TenderLens AI API requests and responses."""

from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


class EligibilityItem(BaseModel):
    id: str
    title: str
    category: str = "Technical & Financial"
    detail: str
    met: bool = False


class RequiredDocumentItem(BaseModel):
    id: str
    name: str
    mandatory: bool = True
    notes: str = ""
    ready: bool = False


class RiskFlagItem(BaseModel):
    id: str
    title: str
    severity: Literal["high", "medium", "low"] = "medium"
    clause_reference: str = "General Clause"
    explanation: str
    mitigation: str


class TenderAnalysisRead(BaseModel):
    id: int
    tender_id: int
    work_summary: str
    plain_english_brief: str
    scope_highlights: list[str]
    estimated_value: str
    estimated_value_numeric: Optional[float] = None
    currency: str
    emd_amount: str
    emd_exemption_notes: str
    submission_deadline: str
    submission_deadline_iso: Optional[str] = None
    pre_bid_date: Optional[str] = None
    bid_validity_days: Optional[str] = None
    completion_period: Optional[str] = None
    eligibility_criteria: list[EligibilityItem]
    required_documents: list[RequiredDocumentItem]
    risk_flags: list[RiskFlagItem]
    go_no_go_score: int
    go_no_go_verdict: str
    decision_rationale: str
    payment_terms: str
    recommended_questions: list[str]

    model_config = {"from_attributes": True}


class TenderChatMessageRead(BaseModel):
    id: int
    tender_id: int
    role: str
    content: str
    citations: list[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class TenderSummaryRead(BaseModel):
    id: int
    filename: str
    title: str
    issuing_authority: Optional[str] = None
    reference_number: Optional[str] = None
    category: Optional[str] = None
    file_size_bytes: int
    page_count: int
    status: str
    ai_provider: str
    created_at: datetime
    go_no_go_score: Optional[int] = None
    go_no_go_verdict: Optional[str] = None
    estimated_value: Optional[str] = None
    emd_amount: Optional[str] = None
    submission_deadline: Optional[str] = None
    high_risk_count: int = 0


class TenderDetailRead(BaseModel):
    id: int
    filename: str
    title: str
    issuing_authority: Optional[str] = None
    reference_number: Optional[str] = None
    category: Optional[str] = None
    file_size_bytes: int
    page_count: int
    status: str
    ai_provider: str
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    analysis: Optional[TenderAnalysisRead] = None
    chat_messages: list[TenderChatMessageRead] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class ChecklistToggleRequest(BaseModel):
    item_type: Literal["eligibility", "document"]
    item_id: str
    checked: bool


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)


class ApiKeyTestRequest(BaseModel):
    api_key: str = Field(..., min_length=10)
    model: str = "gemini-2.5-flash"


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    database_dialect: str
    database_connected: bool
    database_note: Optional[str] = None
    gemini_configured: bool
    gemini_model: str
