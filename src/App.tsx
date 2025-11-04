import React, { useCallback, useRef, useState } from 'react';
import ChatBox from './components/ChatBox';
import { ConnectionStatusIndicator } from './components/ConnectionStatus';
import { ApiDebugPanel } from './components/ApiDebugPanel';
import { useDocuments } from './hooks/useDocuments';
import { useBackendHealth } from './hooks/useBackendHealth';
import type { Document } from './types/api';

// Utility helpers
const formatBytes = (bytes: number) => {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const formatDate = (dateString: string) => {
	try {
		const date = new Date(dateString);
		return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	} catch {
		return 'N/A';
	}
};

const getStatusColor = (status: Document['status']) => {
	switch (status) {
		case 'indexed':
		case 'processed':
			return 'border-green-300 bg-green-50 text-green-700';
		case 'uploaded':
			return 'border-amber-300 bg-amber-50 text-amber-700 animate-pulse';
		case 'error':
			return 'border-red-300 bg-red-50 text-red-700';
		default:
			return 'border-gray-300 bg-gray-50 text-gray-700';
	}
};

const App: React.FC = () => {
	// Backend health check
	const { status: backendStatus, lastCheck, error: healthError, checkHealth } = useBackendHealth({
		checkOnMount: true,
		checkInterval: 60000, // Check every 60 seconds
	});

	// Use the documents hook for real API integration
	const {
		documents,
		activeDocumentId,
		uploading,
		loading,
		error: docError,
		uploadDocument,
		deleteDocument,
		setActiveDocument,
	} = useDocuments({
		autoLoad: true,
		onUploadSuccess: (documentId) => {
			console.log('Document uploaded successfully:', documentId);
		},
		onDeleteSuccess: (documentId) => {
			console.log('Document deleted successfully:', documentId);
		},
	});

	const [dragOver, setDragOver] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const handleFiles = useCallback(
		async (fileList: FileList | null) => {
			if (!fileList || uploading) return;

			// Upload files one by one
			for (let i = 0; i < fileList.length; i++) {
				const file = fileList[i];
				
				console.log('Processing file:', {
					name: file.name,
					type: file.type,
					size: file.size
				});
				
				// Validate file type
				const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
				if (!validTypes.includes(file.type)) {
					console.warn(`Skipping unsupported file type: ${file.type} for ${file.name}`);
					alert(`File type not supported: ${file.type}\nPlease upload PDF, DOCX, or TXT files.`);
					continue;
				}

				try {
					console.log(`Uploading ${file.name}...`);
					await uploadDocument(file);
					console.log(`Successfully uploaded ${file.name}`);
				} catch (error: any) {
					console.error(`Failed to upload ${file.name}:`, error);
					const errorMsg = error?.message || 'Unknown error';
					alert(`Failed to upload ${file.name}\n\nError: ${errorMsg}\n\nCheck console for details.`);
					// Continue with next file even if one fails
				}
			}
		},
		[uploadDocument, uploading]
	);

	const handleDelete = useCallback(
		async (documentId: string) => {
			if (deletingId || uploading) return;
			
			if (!confirm('Are you sure you want to delete this document?')) {
				return;
			}

			setDeletingId(documentId);
			try {
				await deleteDocument(documentId);
			} catch (error) {
				console.error('Failed to delete document:', error);
			} finally {
				setDeletingId(null);
			}
		},
		[deleteDocument, deletingId, uploading]
	);

	const handleSetActive = useCallback(
		async (documentId: string) => {
			try {
				await setActiveDocument(documentId);
			} catch (error) {
				console.error('Failed to set active document:', error);
			}
		},
		[setActiveDocument]
	);

	const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
		e.preventDefault();
		setDragOver(false);
		handleFiles(e.dataTransfer.files);
	};

	return (
			<div className="h-dvh flex text-neutral-900">
				{/* Sidebar */}
				<aside className="w-72 shrink-0 flex flex-col border-r border-[hsl(var(--sb-color-border))] bg-white/75 backdrop-blur-sm">
					<div className="px-5 pt-4 pb-3 border-b border-[hsl(var(--sb-color-border))]">
						<h1 className="text-base font-semibold tracking-tight">Study Buddy<span className="text-blue-600">.</span></h1>
						<p className="mt-1 text-[11px] text-neutral-500 leading-snug">Real-time Q&A over your course PDFs. Keep it focused.</p>
					</div>

					{/* Connection Status */}
					<div className="px-4 pt-3">
						<ConnectionStatusIndicator
							status={backendStatus}
							lastCheck={lastCheck}
							error={healthError}
							onRetry={checkHealth}
						/>
					</div>

					{/* Upload zone */}
					<div className="p-4">
						<div
							className={
								'group rounded-lg border relative flex flex-col items-center justify-center gap-2 text-center text-[12px] px-4 py-6 cursor-pointer outline-none transition ' +
								(dragOver
									? 'border-blue-500 bg-[hsl(var(--sb-color-accent-soft))]'
									: 'border-dashed border-[hsl(var(--sb-color-border))] hover:border-blue-400 hover:bg-[hsl(var(--sb-color-accent-soft)/.55)]')
							}
							onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
							onDragLeave={(e) => { if (e.currentTarget === e.target) setDragOver(false); }}
							onDrop={onDrop}
							onClick={() => !uploading && fileInputRef.current?.click()}
							tabIndex={0}
							onKeyDown={(e) => { if (e.key === 'Enter' && !uploading) fileInputRef.current?.click(); }}
						>
							<div className="flex items-center gap-1 font-medium text-neutral-700">
								<span className="i-lucide-upload-cloud w-4 h-4" aria-hidden />
								{uploading ? 'Uploading...' : 'Upload Documents'}
							</div>
							<p className="text-[10px] text-neutral-500 leading-tight">
								{uploading ? 'Please wait...' : 'PDF, DOCX, TXT • Drag & drop or click'}
							</p>
							<input
								ref={fileInputRef}
								type="file"
								accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
								multiple
								hidden
								disabled={uploading}
								onChange={(e) => handleFiles(e.target.files)}
							/>
						</div>
						{docError && (
							<div className="mt-2 text-[10px] text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
								{docError}
							</div>
						)}
					</div>

					<div className="px-5 pb-2 text-[11px] font-semibold tracking-wide text-neutral-500">
						DOCUMENTS {loading && '(loading...)'}
					</div>
					<div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
						{documents.length === 0 && !loading && (
							<div className="text-[11px] text-neutral-400 italic">No documents yet.</div>
						)}
						{documents.map((doc) => {
							const isActive = doc.document_id === activeDocumentId;
							const isDeleting = doc.document_id === deletingId;
							
							return (
								<div
									key={doc.document_id}
									className={
										'doc-card rounded-lg border px-3 py-2 flex flex-col gap-1 backdrop-blur-sm transition-all ' +
										(isActive
											? 'border-blue-400 bg-blue-50/90 ring-1 ring-blue-300'
											: 'border-[hsl(var(--sb-color-border))] bg-white/90 hover:border-blue-300')
									}
								>
									<div className="flex items-center gap-2">
										<div className="avatar assistant text-[9px]" title="Document">
											{doc.file_type === 'application/pdf' ? 'PDF' : doc.file_type === 'text/plain' ? 'TXT' : 'DOC'}
										</div>
										<div className="min-w-0 flex-1">
											<p className="truncate text-[12px] font-medium" title={doc.filename}>
												{doc.filename}
											</p>
											<div className="flex items-center gap-2 text-[10px] text-neutral-500">
												<span>{formatBytes(doc.file_size)}</span>
												<span className="text-neutral-300">•</span>
												<span>{formatDate(doc.upload_time)}</span>
											</div>
										</div>
										<span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md border ${getStatusColor(doc.status)}`}>
											{doc.status}
										</span>
									</div>
									<div className="flex items-center gap-1 mt-1">
										<button
											onClick={() => handleSetActive(doc.document_id)}
											disabled={isActive || isDeleting}
											className={
												'text-[10px] px-2 py-1 rounded border transition-colors ' +
												(isActive
													? 'border-blue-400 bg-blue-500 text-white cursor-default'
													: 'border-blue-300 text-blue-600 hover:bg-blue-50')
											}
										>
											{isActive ? '✓ Active' : 'Set Active'}
										</button>
										<button
											onClick={() => handleDelete(doc.document_id)}
											disabled={isDeleting}
											className="text-[10px] px-2 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
										>
											{isDeleting ? 'Deleting...' : 'Delete'}
										</button>
										<div className="text-[9px] text-neutral-400 ml-auto">
											{doc.chunk_count} chunks
										</div>
									</div>
								</div>
							);
						})}
					</div>
					<div className="px-5 py-3 border-t border-[hsl(var(--sb-color-border))] text-[10px] text-neutral-400">
						{activeDocumentId ? `Active: ${documents.find(d => d.document_id === activeDocumentId)?.filename || 'Unknown'}` : 'No active document'}
					</div>
				</aside>

						{/* Chat Panel */}
						<main className="flex-1 flex flex-col h-full">
							<ChatBox systemPrompt="Upload course PDFs on the left then ask focused questions. Stay concise and helpful." />
						</main>

						{/* Debug Panel - Remove in production */}
						<ApiDebugPanel />
			</div>
	);
};

export default App;

