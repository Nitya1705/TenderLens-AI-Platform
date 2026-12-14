"""Google Gemini AI document analysis, risk auditing, and Q&A service with offline heuristic fallback."""

import json
import logging
import re
from typing import Any, Optional

from google import genai
from google.genai import types

from app.core.config import settings

logger = logging.getLogger("tenderlens.ai")

MAX_DOC_CHARS_FOR_LLM = 180_000


EXTRACTION_SYSTEM_PROMPT = """You are TenderLens AI, a senior procurement advisor and tender bid strategist.
Analyze the provided tender / RFP document text and extract precise, actionable, plain-English intelligence for a business owner or contractor deciding whether to bid.

Return ONLY valid JSON matching this exact schema:
{
  "title": "Concise official tender title",
  "issuing_authority": "Department / organization issuing the tender",
  "reference_number": "Tender ID / NIT / RFP reference number or 'Not specified'",
  "category": "Sector (e.g., Infrastructure & Civil, IT & Cloud, Healthcare, Energy, Consulting)",
  "work_summary": "Clear 2-3 sentence summary answering: What work is being offered?",
  "plain_english_brief": "Jargon-free executive explanation of deliverables, site/location, and operational expectations.",
  "scope_highlights": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4"],
  "estimated_value": "Formatted value as stated (e.g., 'INR 12.50 Crore' or 'USD 1.2M' or 'Not specified')",
  "estimated_value_numeric": 125000000,
  "currency": "INR or USD or EUR",
  "emd_amount": "Exact EMD / Bid Security amount and accepted instrument (DD/BG/Online) or 'Not specified'",
  "emd_exemption_notes": "Details on MSME / NSIC / Startup exemption or 'No exemption specified'",
  "submission_deadline": "Exact date & time for bid submission as written",
  "submission_deadline_iso": "YYYY-MM-DDTHH:MM:SS if parseable, else null",
  "pre_bid_date": "Pre-bid meeting date/time or 'Not specified'",
  "bid_validity_days": "e.g., '120 days from bid opening' or 'Not specified'",
  "completion_period": "Project execution duration (e.g., '18 Months')",
  "eligibility_criteria": [
    {
      "id": "elig-1",
      "title": "Short requirement label",
      "category": "Financial | Technical Experience | Certifications | Legal",
      "detail": "Exact threshold, years of experience, turnover, or qualification rule",
      "met": false
    }
  ],
  "required_documents": [
    {
      "id": "doc-1",
      "name": "Document name",
      "mandatory": true,
      "notes": "Format/attestation/upload instruction (e.g., Cover-1 Technical Bid)",
      "ready": false
    }
  ],
  "risk_flags": [
    {
      "id": "risk-1",
      "title": "Concise risk or disqualification trigger",
      "severity": "high",
      "clause_reference": "Clause / Section / Page number",
      "explanation": "Why this could hurt margins or disqualify the bidder",
      "mitigation": "Concrete action or pre-bid clarification to reduce risk"
    }
  ],
  "go_no_go_score": 76,
  "go_no_go_verdict": "Strong Go | Conditional Go | High Risk - Review | No-Go",
  "decision_rationale": "2-3 sentence rationale balancing opportunity size, clarity, eligibility strictness, and commercial risks.",
  "payment_terms": "Summary of milestone payments, retention money, or mobilization advance.",
  "recommended_questions": [
    "Smart follow-up question 1 a contractor should ask about this tender",
    "Smart follow-up question 2",
    "Smart follow-up question 3"
  ]
}

Rules:
- Be accurate to the source text. Never invent monetary figures or deadlines; write 'Not specified' if absent.
- Include 4 to 8 eligibility criteria, 5 to 10 required documents, and 3 to 6 risk flags when present in the text.
- Severity must be strictly one of: "high", "medium", "low".
- Ensure every item has a unique string id (e.g. "elig-1", "doc-1", "risk-1").
"""


def _resolve_api_key(api_key_override: Optional[str] = None) -> str:
    return (api_key_override or settings.GEMINI_API_KEY or "").strip()


def _resolve_model(model_override: Optional[str] = None) -> str:
    return (model_override or settings.GEMINI_MODEL or "gemini-2.5-flash").strip()


def _clean_json_text(raw: str) -> str:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def _normalize_analysis_payload(data: dict[str, Any]) -> dict[str, Any]:
    """Ensure every expected key exists with clean types and unique IDs."""
    eligibility = []
    for idx, item in enumerate(data.get("eligibility_criteria") or [], start=1):
        if isinstance(item, dict):
            eligibility.append(
                {
                    "id": str(item.get("id") or f"elig-{idx}"),
                    "title": str(item.get("title") or f"Requirement {idx}"),
                    "category": str(item.get("category") or "Technical & Financial"),
                    "detail": str(item.get("detail") or ""),
                    "met": bool(item.get("met", False)),
                }
            )

    docs = []
    for idx, item in enumerate(data.get("required_documents") or [], start=1):
        if isinstance(item, dict):
            docs.append(
                {
                    "id": str(item.get("id") or f"doc-{idx}"),
                    "name": str(item.get("name") or f"Document {idx}"),
                    "mandatory": bool(item.get("mandatory", True)),
                    "notes": str(item.get("notes") or ""),
                    "ready": bool(item.get("ready", False)),
                }
            )

    risks = []
    for idx, item in enumerate(data.get("risk_flags") or [], start=1):
        if isinstance(item, dict):
            sev = str(item.get("severity") or "medium").lower()
            if sev not in ("high", "medium", "low"):
                sev = "medium"
            risks.append(
                {
                    "id": str(item.get("id") or f"risk-{idx}"),
                    "title": str(item.get("title") or f"Risk Factor {idx}"),
                    "severity": sev,
                    "clause_reference": str(item.get("clause_reference") or "General Terms"),
                    "explanation": str(item.get("explanation") or ""),
                    "mitigation": str(item.get("mitigation") or ""),
                }
            )

    score = data.get("go_no_go_score", 70)
    try:
        score = max(0, min(100, int(score)))
    except (TypeError, ValueError):
        score = 70

    numeric_val = data.get("estimated_value_numeric")
    try:
        numeric_val = float(numeric_val) if numeric_val is not None else None
    except (TypeError, ValueError):
        numeric_val = None

    return {
        "title": str(data.get("title") or "Tender Document Analysis"),
        "issuing_authority": str(data.get("issuing_authority") or "Not specified"),
        "reference_number": str(data.get("reference_number") or "Not specified"),
        "category": str(data.get("category") or "General Procurement"),
        "work_summary": str(data.get("work_summary") or "Summary unavailable."),
        "plain_english_brief": str(data.get("plain_english_brief") or ""),
        "scope_highlights": [str(x) for x in (data.get("scope_highlights") or [])][:8],
        "estimated_value": str(data.get("estimated_value") or "Not specified"),
        "estimated_value_numeric": numeric_val,
        "currency": str(data.get("currency") or "INR"),
        "emd_amount": str(data.get("emd_amount") or "Not specified"),
        "emd_exemption_notes": str(data.get("emd_exemption_notes") or "Check tender schedule for MSME/Startup rules."),
        "submission_deadline": str(data.get("submission_deadline") or "Not specified"),
        "submission_deadline_iso": data.get("submission_deadline_iso"),
        "pre_bid_date": str(data.get("pre_bid_date") or "Not specified"),
        "bid_validity_days": str(data.get("bid_validity_days") or "Not specified"),
        "completion_period": str(data.get("completion_period") or "Not specified"),
        "eligibility_criteria": eligibility,
        "required_documents": docs,
        "risk_flags": risks,
        "go_no_go_score": score,
        "go_no_go_verdict": str(data.get("go_no_go_verdict") or "Conditional Go"),
        "decision_rationale": str(data.get("decision_rationale") or ""),
        "payment_terms": str(data.get("payment_terms") or "Refer to commercial payment schedule."),
        "recommended_questions": [str(q) for q in (data.get("recommended_questions") or [])][:5],
    }


def _heuristic_extract_tender(raw_text: str, filename: str) -> dict[str, Any]:
    """Deterministic pattern-based extraction when no Gemini API key is configured."""
    compact = " ".join(raw_text.split())
    lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip() and not ln.strip().startswith("[Page ")]

    title = next(
        (ln for ln in lines[:12] if 12 <= len(ln) <= 180 and "page" not in ln.lower()),
        filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").title(),
    )

    ref_match = re.search(
        r"(?:NIT|RFP|Tender\s*(?:No|ID|Ref(?:erence)?)|Bid\s*No)[.:\s#-]*([A-Z0-9/_-]{4,40})",
        raw_text,
        re.IGNORECASE,
    )
    auth_match = re.search(
        r"(?:Issuing\s*Authority|Department|Organization|Client|Invited\s*by)[:\s-]+([^\n]{5,120})",
        raw_text,
        re.IGNORECASE,
    )
    val_match = re.search(
        r"(?:Estimated\s*(?:Project\s*)?(?:Cost|Value)|Tender\s*Value|Contract\s*Value)[^\n:]*[:\s-]+([^\n]{3,80})",
        raw_text,
        re.IGNORECASE,
    )
    emd_match = re.search(
        r"(?:EMD|Earnest\s*Money\s*Deposit|Bid\s*Security)[^\n:]*[:\s-]+([^\n]{3,100})",
        raw_text,
        re.IGNORECASE,
    )
    deadline_match = re.search(
        r"(?:Last\s*Date|Submission\s*Deadline|Bid\s*(?:Submission\s*)?Closing\s*Date|Due\s*Date)[^\n:]*[:\s-]+([^\n]{4,90})",
        raw_text,
        re.IGNORECASE,
    )
    prebid_match = re.search(
        r"(?:Pre[- ]?Bid\s*(?:Meeting|Conference)?)[^\n:]*[:\s-]+([^\n]{4,80})",
        raw_text,
        re.IGNORECASE,
    )
    period_match = re.search(
        r"(?:Completion\s*Period|Contract\s*Duration|Project\s*Duration)[^\n:]*[:\s-]+([^\n]{3,80})",
        raw_text,
        re.IGNORECASE,
    )

    # Extract work summary from early non-header text
    summary_sentences = [ln for ln in lines[1:18] if len(ln) > 35][:4]
    work_summary = " ".join(summary_sentences)[:500] or f"Procurement scope extracted from {filename}."

    # Eligibility detection
    eligibility: list[dict[str, Any]] = []
    elig_patterns = [
        ("Financial Turnover", "Financial", r"(?:turnover|net\s*worth)[^\n.]{0,140}"),
        ("Prior Work Experience", "Technical Experience", r"(?:similar\s*work|years?\s*of\s*experience|completed\s*project)[^\n.]{0,150}"),
        ("Certifications & Registrations", "Certifications", r"(?:ISO\s*\d+|GST|PAN|PF|ESI|license|registration)[^\n.]{0,120}"),
    ]
    for idx, (label, cat, pat) in enumerate(elig_patterns, start=1):
        m = re.search(pat, compact, re.IGNORECASE)
        if m:
            eligibility.append(
                {
                    "id": f"elig-{idx}",
                    "title": label,
                    "category": cat,
                    "detail": m.group(0).strip(),
                    "met": False,
                }
            )
    if not eligibility:
        eligibility.append(
            {
                "id": "elig-1",
                "title": "General Bidder Qualification",
                "category": "Technical & Financial",
                "detail": "Review tender eligibility section (add Gemini API key for deep clause-level extraction).",
                "met": False,
            }
        )

    # Document checklist detection
    doc_keywords = [
        ("EMD / Bid Security Instrument", r"\b(?:EMD|Earnest\s*Money|Bank\s*Guarantee|Demand\s*Draft)\b"),
        ("GST & PAN Registration Copies", r"\b(?:GST|PAN)\b"),
        ("Audited Balance Sheets / Turnover Certificate", r"\b(?:turnover|balance\s*sheet|CA\s*certificate|audited)\b"),
        ("Work Completion / Experience Certificates", r"\b(?:experience|completion\s*certificate|work\s*order)\b"),
        ("Non-Blacklisting & Integrity Affidavit", r"\b(?:affidavit|blacklist|integrity\s*pact|undertaking)\b"),
        ("Signed Technical & Financial Bid Forms", r"\b(?:BOQ|technical\s*bid|price\s*bid|bid\s*form)\b"),
    ]
    req_docs = []
    for idx, (doc_name, pat) in enumerate(doc_keywords, start=1):
        if re.search(pat, compact, re.IGNORECASE):
            req_docs.append(
                {
                    "id": f"doc-{idx}",
                    "name": doc_name,
                    "mandatory": True,
                    "notes": "Detected in tender text; verify format & attestation.",
                    "ready": False,
                }
            )
    if not req_docs:
        req_docs.append(
            {
                "id": "doc-1",
                "name": "Standard Technical & Financial Bid Envelope",
                "mandatory": True,
                "notes": "Verify checklist inside uploaded tender PDF.",
                "ready": False,
            }
        )

    # Risk detection
    risk_signals = [
        (
            "Liquidated Damages / Delay Penalty Clause",
            "high",
            r"(?:liquidated\s*damages|penalty|LD\s*@)[^\n.]{0,140}",
            "Delays in execution can trigger steep deductions from milestone invoices.",
            "Include buffer time in project schedule and clarify force-majeure carve-outs in pre-bid.",
        ),
        (
            "Forfeiture of EMD / Performance Security",
            "high",
            r"(?:forfeit|performance\s*security|PBG|bank\s*guarantee)[^\n.]{0,140}",
            "Incomplete documentation, bid withdrawal, or post-award delays risk EMD/PBG forfeiture.",
            "Double-check bid validity window and verify BG format with your bank early.",
        ),
        (
            "Strict Disqualification / Rejection Conditions",
            "medium",
            r"(?:liable\s*to\s*be\s*rejected|summarily\s*rejected|disqualif)[^\n.]{0,140}",
            "Technical non-compliance or missing signed annexures can cause immediate rejection.",
            "Use the interactive document readiness checklist before portal submission.",
        ),
    ]
    risk_flags = []
    for idx, (title_r, sev, pat, expl, mit) in enumerate(risk_signals, start=1):
        m = re.search(pat, compact, re.IGNORECASE)
        if m:
            risk_flags.append(
                {
                    "id": f"risk-{idx}",
                    "title": title_r,
                    "severity": sev,
                    "clause_reference": f"Excerpt: \"{m.group(0).strip()[:110]}...\"",
                    "explanation": expl,
                    "mitigation": mit,
                }
            )
    if not risk_flags:
        risk_flags.append(
            {
                "id": "risk-1",
                "title": "Manual Legal Clause Review Recommended",
                "severity": "medium",
                "clause_reference": "Full Document",
                "explanation": "Running in offline heuristic mode without Gemini AI. Connect a Gemini API key for deep semantic risk scanning.",
                "mitigation": "Add GEMINI_API_KEY in Settings to unlock full AI clause risk auditing.",
            }
        )

    has_msme = bool(re.search(r"\b(?:MSME|NSIC|Startup)\b", compact, re.IGNORECASE))

    return _normalize_analysis_payload(
        {
            "title": title,
            "issuing_authority": auth_match.group(1).strip() if auth_match else "Extracted from uploaded PDF",
            "reference_number": ref_match.group(1).strip() if ref_match else "Not specified",
            "category": "Procurement Document",
            "work_summary": work_summary,
            "plain_english_brief": (
                "Analyzed using TenderLens fast offline heuristic engine. Configure a Google Gemini API key "
                "in Settings for deep multi-page AI summarization and clause reasoning."
            ),
            "scope_highlights": [ln[:140] for ln in lines[:4]],
            "estimated_value": val_match.group(1).strip() if val_match else "Not specified",
            "estimated_value_numeric": None,
            "currency": "INR" if ("₹" in raw_text or "INR" in raw_text or "Crore" in raw_text or "Lakh" in raw_text) else "USD",
            "emd_amount": emd_match.group(1).strip() if emd_match else "Not specified",
            "emd_exemption_notes": "MSME/NSIC/Startup exemption mentioned in document — verify eligibility." if has_msme else "No explicit MSME exemption keyword detected.",
            "submission_deadline": deadline_match.group(1).strip() if deadline_match else "Not specified",
            "submission_deadline_iso": None,
            "pre_bid_date": prebid_match.group(1).strip() if prebid_match else "Not specified",
            "bid_validity_days": "Check commercial terms",
            "completion_period": period_match.group(1).strip() if period_match else "Not specified",
            "eligibility_criteria": eligibility,
            "required_documents": req_docs,
            "risk_flags": risk_flags,
            "go_no_go_score": 68,
            "go_no_go_verdict": "Conditional Go",
            "decision_rationale": "Baseline structured facts extracted via offline parser. Verify key clauses and connect Gemini AI for complete risk scoring.",
            "payment_terms": "Refer to payment schedule section of the tender.",
            "recommended_questions": [
                "What is the exact EMD amount and is MSME exemption allowed?",
                "What turnover and prior experience criteria are mandatory?",
                "What penalty or liquidated damages clauses apply?",
            ],
        }
    )


def analyze_tender_document(
    raw_text: str,
    filename: str,
    api_key_override: Optional[str] = None,
    model_override: Optional[str] = None,
) -> tuple[dict[str, Any], str]:
    """Analyze extracted tender text via Gemini API, or fall back to heuristic extraction."""
    api_key = _resolve_api_key(api_key_override)
    model_name = _resolve_model(model_override)

    if not api_key:
        logger.info("No Gemini API key configured; running offline heuristic extractor.")
        return _heuristic_extract_tender(raw_text, filename), "heuristic"

    try:
        client = genai.Client(api_key=api_key)
        clipped_text = raw_text[:MAX_DOC_CHARS_FOR_LLM]
        prompt = (
            f"Filename: {filename}\n\n"
            f"--- TENDER DOCUMENT CONTENT ---\n{clipped_text}"
        )
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=EXTRACTION_SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.15,
            ),
        )
        raw_json = _clean_json_text(response.text or "{}")
        parsed = json.loads(raw_json)
        return _normalize_analysis_payload(parsed), "gemini"
    except Exception as exc:
        logger.warning("Gemini analysis failed (%s); falling back to heuristic extractor.", exc)
        fallback = _heuristic_extract_tender(raw_text, filename)
        fallback["plain_english_brief"] = (
            f"Gemini API call could not complete ({exc}). Showing offline heuristic extraction instead."
        )
        return fallback, "heuristic"


def answer_tender_question(
    question: str,
    raw_text: str,
    analysis_snapshot: dict[str, Any],
    history: list[dict[str, str]],
    api_key_override: Optional[str] = None,
    model_override: Optional[str] = None,
) -> tuple[str, list[str]]:
    """Answer a bidder's question grounded in the tender PDF text and extracted analysis."""
    api_key = _resolve_api_key(api_key_override)
    model_name = _resolve_model(model_override)

    if api_key:
        try:
            client = genai.Client(api_key=api_key)
            history_block = "\n".join(
                f"{msg['role'].upper()}: {msg['content']}" for msg in history[-6:]
            )
            system_instruction = (
                "You are TenderLens AI Copilot, an expert procurement analyst helping a contractor evaluate a tender.\n"
                "Answer ONLY based on the provided tender document text and structured summary. "
                "Cite [Page N] references whenever possible. If information is missing from the document, say so clearly.\n"
                "Return valid JSON: {\"answer\": \"clear markdown response\", \"citations\": [\"Page 1\", \"Clause 4.2\"]}"
            )
            prompt = (
                f"STRUCTURED SUMMARY:\n{json.dumps(analysis_snapshot, indent=2)[:8000]}\n\n"
                f"RECENT CHAT:\n{history_block}\n\n"
                f"TENDER TEXT:\n{raw_text[:120000]}\n\n"
                f"USER QUESTION: {question}"
            )
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    temperature=0.2,
                ),
            )
            parsed = json.loads(_clean_json_text(response.text or "{}"))
            answer = str(parsed.get("answer") or "I could not generate an answer from the document.")
            citations = [str(c) for c in (parsed.get("citations") or [])][:6]
            return answer, citations
        except Exception as exc:
            logger.warning("Gemini Q&A failed (%s); using grounded text search fallback.", exc)

    # Grounded offline keyword search fallback
    q_words = [w.lower() for w in re.findall(r"[a-zA-Z0-9]{3,}", question) if w.lower() not in {"what", "when", "which", "where", "does", "this", "that", "have", "with", "from", "about"}]
    pages = re.split(r"(?=\[Page \d+\])", raw_text)
    scored_snippets: list[tuple[int, str, str]] = []

    for page_block in pages:
        block = page_block.strip()
        if not block:
            continue
        page_label_match = re.match(r"\[(Page \d+)\]", block)
        page_label = page_label_match.group(1) if page_label_match else "Document"
        for line in block.splitlines():
            low = line.lower()
            hits = sum(1 for w in q_words if w in low)
            if hits > 0:
                scored_snippets.append((hits, page_label, line.strip()))

    scored_snippets.sort(key=lambda x: x[0], reverse=True)
    top = scored_snippets[:4]

    if top:
        bullets = "\n".join(f"- **{pg}**: {txt}" for _, pg, txt in top)
        citations = list(dict.fromkeys(pg for _, pg, _ in top))
        answer = (
            f"Here are the most relevant clauses found in the tender document for your question:\n\n"
            f"{bullets}\n\n"
            f"*Tip: Connect a Google Gemini API key in Settings for synthesized natural-language reasoning across all pages.*"
        )
        return answer, citations

    # Fallback to structured summary fields
    answer = (
        f"Based on the extracted tender brief:\n"
        f"- **Estimated Value:** {analysis_snapshot.get('estimated_value', 'Not specified')}\n"
        f"- **EMD:** {analysis_snapshot.get('emd_amount', 'Not specified')}\n"
        f"- **Submission Deadline:** {analysis_snapshot.get('submission_deadline', 'Not specified')}\n"
        f"- **Payment Terms:** {analysis_snapshot.get('payment_terms', 'Not specified')}\n\n"
        f"No exact keyword match was found for \"{question}\". Add a Gemini API key in Settings for full semantic Q&A."
    )
    return answer, ["Structured Summary"]


def test_gemini_connection(api_key: str, model: str = "gemini-2.5-flash") -> tuple[bool, str]:
    """Verify a user-supplied Gemini API key with a lightweight prompt."""
    try:
        client = genai.Client(api_key=api_key.strip())
        response = client.models.generate_content(
            model=model.strip(),
            contents="Reply with OK",
            config=types.GenerateContentConfig(max_output_tokens=10, temperature=0.0),
        )
        return True, f"Connected to {model} ({(response.text or 'OK').strip()})"
    except Exception as exc:
        return False, str(exc)
