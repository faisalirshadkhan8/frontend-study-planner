import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Document } from '../types/api';

interface UseDocumentsOptions {
  autoLoad?: boolean; // Auto-load documents on mount
  onUploadSuccess?: (documentId: string) => void;
  onDeleteSuccess?: (documentId: string) => void;
}

export function useDocuments(options: UseDocumentsOptions = {}) {
  const { autoLoad = true, onUploadSuccess, onDeleteSuccess } = options;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load all documents from backend
   */
  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getDocuments();
      setDocuments(response.documents);
    } catch (err: any) {
      const message = err?.message || 'Failed to load documents';
      setError(message);
      console.error('Error loading documents:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Load active document from backend
   */
  const loadActiveDocument = useCallback(async () => {
    try {
      const response = await api.getActiveDocument();
      setActiveDocumentId(response.document_id);
    } catch (err: any) {
      console.error('Error loading active document:', err);
      // Don't set error state for this - it's not critical
    }
  }, []);

  /**
   * Upload a new document
   */
  const uploadDocument = useCallback(
    async (file: File) => {
      setUploading(true);
      setError(null);
      try {
        const response = await api.uploadDocument(file);
        console.log('Upload success:', response);
        
        // Reload documents to include the new one
        await loadDocuments();
        
        // Automatically set as active document
        await setActiveDocument(response.document_id);
        
        onUploadSuccess?.(response.document_id);
        
        return response;
      } catch (err: any) {
        const message = err?.message || 'Failed to upload document';
        setError(message);
        console.error('Error uploading document:', err);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [loadDocuments, onUploadSuccess]
  );

  /**
   * Delete a document
   */
  const deleteDocument = useCallback(
    async (documentId: string) => {
      setError(null);
      try {
        await api.deleteDocument(documentId);
        
        // Remove from local state immediately
        setDocuments((prev) => prev.filter((doc) => doc.document_id !== documentId));
        
        // Clear active document if it was the deleted one
        if (activeDocumentId === documentId) {
          setActiveDocumentId(null);
          await api.setActiveDocument({ document_id: null });
        }
        
        onDeleteSuccess?.(documentId);
      } catch (err: any) {
        const message = err?.message || 'Failed to delete document';
        setError(message);
        console.error('Error deleting document:', err);
        throw err;
      }
    },
    [activeDocumentId, onDeleteSuccess]
  );

  /**
   * Set active document for queries
   */
  const setActiveDocument = useCallback(async (documentId: string | null) => {
    setError(null);
    try {
      await api.setActiveDocument({ document_id: documentId });
      setActiveDocumentId(documentId);
    } catch (err: any) {
      const message = err?.message || 'Failed to set active document';
      setError(message);
      console.error('Error setting active document:', err);
      throw err;
    }
  }, []);

  /**
   * Get document by ID
   */
  const getDocumentById = useCallback(
    (documentId: string): Document | undefined => {
      return documents.find((doc) => doc.document_id === documentId);
    },
    [documents]
  );

  /**
   * Get active document object
   */
  const activeDocument = activeDocumentId ? getDocumentById(activeDocumentId) : null;

  // Auto-load documents and active document on mount
  useEffect(() => {
    if (autoLoad) {
      loadDocuments();
      loadActiveDocument();
    }
  }, [autoLoad, loadDocuments, loadActiveDocument]);

  return {
    // State
    documents,
    activeDocumentId,
    activeDocument,
    loading,
    uploading,
    error,
    
    // Actions
    uploadDocument,
    deleteDocument,
    setActiveDocument,
    loadDocuments,
    loadActiveDocument,
    getDocumentById,
  } as const;
}
