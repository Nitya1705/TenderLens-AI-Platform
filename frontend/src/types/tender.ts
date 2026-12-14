export interface EligibilityItem {
  id: string;
  title: string;
  category: string;
  detail: string;
  met: boolean;
}

export interface RequiredDocumentItem {
  id: string;
  name: string;
  mandatory: boolean;
  notes: string;
  ready: boolean;
}

export interface RiskFlagItem {
  id: string;
  title: string;
  severity: "high" | "medium" | "low";
  clause_reference: string;
  explanation: string;
  mitigation: string;
}

export interface TenderAnalysis {
  id: number;
  tender_id: number;
  work_summary: string;
  plain_english_brief: string;
  scope_highlights: string[];
  estimated_value: string;
  estimated_value_numeric: number | null;
  currency: string;
  emd_amount: string;
  emd_exemption_notes: string;
  submission_deadline: string;
  submission_deadline_iso: string | null;
  pre_bid_date: string | null;
  bid_validity_days: string | null;
  completion_period: string | null;
  eligibility_criteria: EligibilityItem[];
  required_documents: RequiredDocumentItem[];
  risk_flags: RiskFlagItem[];
  go_no_go_score: number;
  go_no_go_verdict: string;
  decision_rationale: string;
  payment_terms: string;
  recommended_questions: string[];
}

export interface ChatMessage {
  id: number;
  tender_id: number;
  role: "user" | "assistant";
  content: string;
  citations: string[];
  created_at: string;
}

export interface TenderSummary {
  id: number;
  filename: string;
  title: string;
  issuing_authority: string | null;
  reference_number: string | null;
  category: string | null;
  file_size_bytes: number;
  page_count: number;
  status: string;
  ai_provider: string;
  created_at: string;
  go_no_go_score: number | null;
  go_no_go_verdict: string | null;
  estimated_value: string | null;
  emd_amount: string | null;
  submission_deadline: string | null;
  high_risk_count: number;
}

export interface TenderDetail {
  id: number;
  filename: string;
  title: string;
  issuing_authority: string | null;
  reference_number: string | null;
  category: string | null;
  file_size_bytes: number;
  page_count: number;
  status: string;
  ai_provider: string;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  analysis: TenderAnalysis | null;
  chat_messages: ChatMessage[];
}

export interface SampleTenderOption {
  key: string;
  filename: string;
  title: string;
  issuing_authority: string;
  category: string;
  estimated_value: string;
  emd_amount: string;
  go_no_go_score: number;
  go_no_go_verdict: string;
}

export interface HealthStatus {
  status: string;
  app_name: string;
  version: string;
  database_dialect: string;
  database_connected: boolean;
  database_note: string | null;
  gemini_configured: boolean;
  gemini_model: string;
}
