// Central API type contracts shared across the app.
// Based on backend API specification from ESSENTIAL_ENDPOINTS.md

// ===== 1. UPLOAD ENDPOINT =====
export interface UploadResponse {
  message: string;
  document_id: string;
  filename: string;
  chunks_indexed: number;
  vector_store_stats: {
    total_documents: number;
    total_vectors: number;
  };
}

// ===== 2. ASK ENDPOINT =====
export interface AskRequest {
  question: string;
  document_id?: string; // Optional: scope query to specific document
}

export interface AskSource {
  type: "retrieval" | "fallback" | "file";
  document_id?: string;
  chunk_id?: string;
  text?: string;
  similarity?: number;
  path?: string;
}

export interface AskResponse {
  answer: string;
  sources: AskSource[];
  meta: {
    model: string;
    has_sources: boolean;
    token_count?: number;
  };
}

// Legacy types for compatibility
export interface SourceChunk {
  name: string; // filename
  page?: number; // page number if available
  snippet?: string; // small text window
}

export interface AskResponseFinal {
  id: string;
  role: 'assistant';
  content: string;
  sources?: SourceChunk[];
}

export type AskAPIResponse = AskResponseFinal; // non-streaming for now

// ===== 3. DOCUMENTS ENDPOINT =====
export interface Document {
  document_id: string;
  filename: string;
  file_size: number;
  file_type: string;
  upload_time: string;
  processed_time: string;
  text_length: number;
  chunk_count: number;
  status: "uploaded" | "processed" | "indexed" | "error";
}

export interface DocumentsResponse {
  documents: Document[];
  total: number;
}

// ===== 4. DELETE DOCUMENT ENDPOINT =====
export interface DeleteDocumentResponse {
  message: string;
  document_id: string;
  vectors_removed: number;
}

// ===== 5. ACTIVE DOCUMENT ENDPOINTS =====
export interface SetActiveDocumentRequest {
  document_id: string | null;
}

export interface SetActiveDocumentResponse {
  message: "Active document set" | "Active document cleared";
  document_id?: string;
}

export interface GetActiveDocumentResponse {
  document_id: string | null;
}

// ===== 6. HEALTH ENDPOINT =====
export interface HealthResponse {
  status: "healthy";
  timestamp: string;
}

// ===== 7. DOCUMENT CONTENT ENDPOINT (Optional) =====
export interface DocumentContentResponse {
  document_id: string;
  filename: string;
  content: string;
  metadata: {
    file_type: string;
    file_size: number;
    text_length: number;
    truncated: boolean;
  };
}

// ===== 8. RAG STATS ENDPOINT (Optional) =====
export interface RagStatsResponse {
  version: string;
  documents_count: number;
  embedding_model: string;
  vector_store_stats: {
    total_documents: number;
    total_vectors: number;
    embedding_dimension: number;
  };
}

// ===== 9. WARMUP ENDPOINT (Optional) =====
export interface WarmupResponse {
  message: string;
  model: string;
  embedding_dimension: number;
  warmup_time_ms: number;
}

// ===== ERROR RESPONSE =====
export interface ErrorResponse {
  error: string;
  status?: number;
}
