import type {
  AskRequest,
  AskResponse,
  DocumentsResponse,
  UploadResponse,
  DeleteDocumentResponse,
  SetActiveDocumentRequest,
  SetActiveDocumentResponse,
  GetActiveDocumentResponse,
  HealthResponse,
  DocumentContentResponse,
  RagStatsResponse,
  WarmupResponse,
} from '../types/api';

const BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000';
const API_KEY = import.meta.env.VITE_API_KEY || ''; // Optional API key from env

// Helper to build full URL (non-proxied, for production). For dev we can rely on proxy using /api prefix.
function buildUrl(path: string, useProxy = false) {
  if (useProxy && path.startsWith('/')) return `/api${path}`; // dev proxy path
  return `${BASE}${path}`;
}

// Helper to get headers with optional API key
function getHeaders(includeApiKey = false): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (includeApiKey && API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let errorMessage = `HTTP ${res.status}: ${res.statusText}`;
    
    // Try to parse JSON error response
    try {
      const errorData = JSON.parse(text);
      if (errorData.error) {
        errorMessage = errorData.error;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      }
    } catch {
      if (text) errorMessage += ` - ${text}`;
    }
    
    console.error('API Error:', {
      status: res.status,
      statusText: res.statusText,
      message: errorMessage,
      rawResponse: text
    });
    
    throw new Error(errorMessage);
  }
  return res.json() as Promise<T>;
}

// ===== PHASE 1: MUST-HAVE ENDPOINTS =====

/**
 * 1. POST /upload - Upload document for processing and indexing
 * Priority: 🔴 MUST-HAVE
 */
export async function uploadDocument(file: File, signal?: AbortSignal): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file); // Field name MUST be "file"

  // IMPORTANT: Do NOT set Content-Type header when using FormData
  // The browser will automatically set it with the correct boundary
  const headers: HeadersInit = {};
  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }

  console.log('Uploading file:', {
    name: file.name,
    type: file.type,
    size: file.size,
    url: buildUrl('/upload'),
    hasApiKey: !!API_KEY
  });

  const res = await fetch(buildUrl('/upload'), {
    method: 'POST',
    headers,
    body: formData,
    signal,
  });
  
  console.log('Upload response:', {
    status: res.status,
    statusText: res.statusText,
    ok: res.ok
  });
  
  return handleJson<UploadResponse>(res);
}

/**
 * 2. POST /ask - Ask questions about uploaded documents
 * Priority: 🔴 MUST-HAVE
 */
export async function ask(payload: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
  const res = await fetch(buildUrl('/ask'), {
    method: 'POST',
    headers: getHeaders(true),
    body: JSON.stringify(payload),
    signal,
  });
  return handleJson<AskResponse>(res);
}

/**
 * 3. GET /documents - List all uploaded documents
 * Priority: 🔴 MUST-HAVE
 */
export async function getDocuments(signal?: AbortSignal): Promise<DocumentsResponse> {
  const res = await fetch(buildUrl('/documents'), {
    method: 'GET',
    signal,
  });
  return handleJson<DocumentsResponse>(res);
}

/**
 * 4. DELETE /documents/{document_id} - Delete a document
 * Priority: 🔴 MUST-HAVE
 */
export async function deleteDocument(documentId: string, signal?: AbortSignal): Promise<DeleteDocumentResponse> {
  const headers: HeadersInit = {};
  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }

  const res = await fetch(buildUrl(`/documents/${documentId}`), {
    method: 'DELETE',
    headers,
    signal,
  });
  return handleJson<DeleteDocumentResponse>(res);
}

// ===== PHASE 2: RECOMMENDED ENDPOINTS =====

/**
 * 5. POST /active-document - Set active document for session
 * Priority: 🟡 RECOMMENDED
 */
export async function setActiveDocument(
  payload: SetActiveDocumentRequest,
  signal?: AbortSignal
): Promise<SetActiveDocumentResponse> {
  const res = await fetch(buildUrl('/active-document'), {
    method: 'POST',
    headers: getHeaders(false),
    body: JSON.stringify(payload),
    signal,
  });
  return handleJson<SetActiveDocumentResponse>(res);
}

/**
 * 6. GET /active-document - Get active document for session
 * Priority: 🟡 RECOMMENDED
 */
export async function getActiveDocument(signal?: AbortSignal): Promise<GetActiveDocumentResponse> {
  const res = await fetch(buildUrl('/active-document'), {
    method: 'GET',
    signal,
  });
  return handleJson<GetActiveDocumentResponse>(res);
}

/**
 * 7. GET /health - Check backend health
 * Priority: 🟡 RECOMMENDED
 */
export async function health(signal?: AbortSignal): Promise<HealthResponse> {
  const res = await fetch(buildUrl('/health'), { signal });
  return handleJson<HealthResponse>(res);
}

// ===== PHASE 3: OPTIONAL ENDPOINTS =====

/**
 * 8. GET /documents/{document_id}/content - Get document content
 * Priority: 🟢 OPTIONAL
 */
export async function getDocumentContent(
  documentId: string,
  maxLength?: number,
  signal?: AbortSignal
): Promise<DocumentContentResponse> {
  const url = maxLength
    ? buildUrl(`/documents/${documentId}/content?max_length=${maxLength}`)
    : buildUrl(`/documents/${documentId}/content`);

  const res = await fetch(url, {
    method: 'GET',
    signal,
  });
  return handleJson<DocumentContentResponse>(res);
}

/**
 * 9. GET /rag/stats - Get RAG system statistics
 * Priority: 🟢 OPTIONAL
 */
export async function getRagStats(signal?: AbortSignal): Promise<RagStatsResponse> {
  const res = await fetch(buildUrl('/rag/stats'), {
    method: 'GET',
    signal,
  });
  return handleJson<RagStatsResponse>(res);
}

/**
 * 10. POST /rag/warmup - Warmup embedding model
 * Priority: 🟢 OPTIONAL
 */
export async function warmupRag(signal?: AbortSignal): Promise<WarmupResponse> {
  const res = await fetch(buildUrl('/rag/warmup'), {
    method: 'POST',
    signal,
  });
  return handleJson<WarmupResponse>(res);
}

// Export consolidated API object
export const api = {
  // Phase 1: Must-have
  uploadDocument,
  ask,
  getDocuments,
  deleteDocument,
  // Phase 2: Recommended
  setActiveDocument,
  getActiveDocument,
  health,
  // Phase 3: Optional
  getDocumentContent,
  getRagStats,
  warmupRag,
};
