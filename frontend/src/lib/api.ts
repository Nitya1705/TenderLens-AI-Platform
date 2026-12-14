import type {
  ChatMessage,
  HealthStatus,
  SampleTenderOption,
  TenderDetail,
  TenderSummary,
} from "../types/tender";

const GEMINI_KEY_STORAGE = "tenderlens_gemini_api_key";
const GEMINI_MODEL_STORAGE = "tenderlens_gemini_model";

export function getStoredAiConfig(): { apiKey: string; model: string } {
  return {
    apiKey: localStorage.getItem(GEMINI_KEY_STORAGE) || "",
    model: localStorage.getItem(GEMINI_MODEL_STORAGE) || "gemini-2.5-flash",
  };
}

export function saveStoredAiConfig(apiKey: string, model: string): void {
  if (apiKey.trim()) {
    localStorage.setItem(GEMINI_KEY_STORAGE, apiKey.trim());
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
  localStorage.setItem(GEMINI_MODEL_STORAGE, model.trim() || "gemini-2.5-flash");
}

function buildAiHeaders(): Record<string, string> {
  const { apiKey, model } = getStoredAiConfig();
  const headers: Record<string, string> = {};
  if (apiKey) headers["X-Gemini-Api-Key"] = apiKey;
  if (model) headers["X-Gemini-Model"] = model;
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.detail) detail = errBody.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const api = {
  async getHealth(): Promise<HealthStatus> {
    const res = await fetch("/api/health", { headers: buildAiHeaders() });
    return handleResponse<HealthStatus>(res);
  },

  async listSamples(): Promise<SampleTenderOption[]> {
    const res = await fetch("/api/samples");
    return handleResponse<SampleTenderOption[]>(res);
  },

  async loadSample(sampleKey: string): Promise<TenderDetail> {
    const res = await fetch(`/api/samples/${encodeURIComponent(sampleKey)}`, {
      method: "POST",
    });
    return handleResponse<TenderDetail>(res);
  },

  async listTenders(): Promise<TenderSummary[]> {
    const res = await fetch("/api/tenders");
    return handleResponse<TenderSummary[]>(res);
  },

  async getTender(tenderId: number): Promise<TenderDetail> {
    const res = await fetch(`/api/tenders/${tenderId}`);
    return handleResponse<TenderDetail>(res);
  },

  async uploadTenderPdf(file: File): Promise<TenderDetail> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/tenders/upload", {
      method: "POST",
      headers: buildAiHeaders(),
      body: formData,
    });
    return handleResponse<TenderDetail>(res);
  },

  async reanalyzeTender(tenderId: number): Promise<TenderDetail> {
    const res = await fetch(`/api/tenders/${tenderId}/reanalyze`, {
      method: "POST",
      headers: buildAiHeaders(),
    });
    return handleResponse<TenderDetail>(res);
  },

  async toggleChecklist(
    tenderId: number,
    itemType: "eligibility" | "document",
    itemId: string,
    checked: boolean
  ): Promise<TenderDetail> {
    const res = await fetch(`/api/tenders/${tenderId}/checklist`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item_type: itemType, item_id: itemId, checked }),
    });
    return handleResponse<TenderDetail>(res);
  },

  async sendChat(tenderId: number, question: string): Promise<ChatMessage[]> {
    const res = await fetch(`/api/tenders/${tenderId}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...buildAiHeaders(),
      },
      body: JSON.stringify({ question }),
    });
    return handleResponse<ChatMessage[]>(res);
  },

  async deleteTender(tenderId: number): Promise<void> {
    const res = await fetch(`/api/tenders/${tenderId}`, { method: "DELETE" });
    return handleResponse<void>(res);
  },

  async testGeminiKey(
    apiKey: string,
    model: string
  ): Promise<{ ok: boolean; message: string }> {
    const res = await fetch("/api/ai/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: apiKey, model }),
    });
    return handleResponse<{ ok: boolean; message: string }>(res);
  },
};
