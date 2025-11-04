# Quick Start Guide - RAG Chatbot Frontend

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Backend server running on `http://127.0.0.1:5000`

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   
   Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env   # Windows
   # or
   cp .env.example .env     # Mac/Linux
   ```

   Edit `.env` and configure:
   ```env
   VITE_API_BASE=http://127.0.0.1:5000
   
   # Optional: Only if backend requires API key
   # VITE_API_KEY=your-api-key-here
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   - Navigate to `http://localhost:5173` (or the URL shown in terminal)
   - The app will automatically check backend connection

---

## ✅ Backend Integration Status

### Phase 1: Core Functionality ✅ COMPLETE
- ✅ Upload documents (PDF, DOCX, TXT)
- ✅ Ask questions with RAG
- ✅ List all documents
- ✅ Delete documents
- ✅ Set/Get active document

### Phase 2: Enhanced UX ✅ COMPLETE
- ✅ Display sources with similarity scores
- ✅ Display metadata (model, tokens, etc.)
- ✅ Backend health monitoring
- ✅ Connection status indicator
- ✅ Auto-retry on connection failure
- ✅ Loading states and error handling

### Phase 3: Optional Features ⏳ NOT IMPLEMENTED
- ⏳ Document content preview
- ⏳ RAG statistics dashboard
- ⏳ Warmup optimization

---

## 📖 How to Use

### 1. Check Connection Status
- Look at the top of the sidebar
- Should show "✓ Connected" in green
- If red/disconnected, click "Retry" or check backend

### 2. Upload Documents
- **Drag & drop** files into the upload zone, OR
- **Click** the upload zone to browse files
- Supported formats: PDF, DOCX, TXT
- Documents will appear in the list below

### 3. Manage Documents
Each document card shows:
- Filename and file size
- Upload time
- Status badge (uploaded/processed/indexed/error)
- Number of chunks indexed

**Actions:**
- **Set Active**: Click to make this document the context for questions
- **Delete**: Remove document (requires confirmation)

### 4. Ask Questions
- Type your question in the chat input at the bottom
- Press Enter or click "Send"
- Questions are automatically scoped to the active document
- If no active document is set, queries all documents

### 5. View Responses
Each AI response shows:
- **Answer**: The AI-generated response
- **Sources**: Document chunks used to generate the answer
  - Type badge (retrieval/file/fallback)
  - Similarity score
  - Text snippet
- **Metadata**: Model name, token count, source availability

---

## 🔧 API Endpoints Used

### Core Endpoints (Phase 1)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/upload` | POST | Upload document for indexing |
| `/ask` | POST | Ask questions about documents |
| `/documents` | GET | List all uploaded documents |
| `/documents/{id}` | DELETE | Delete a document |

### Enhanced Endpoints (Phase 2)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/active-document` | POST | Set active document |
| `/active-document` | GET | Get current active document |
| `/health` | GET | Check backend health |

### Optional Endpoints (Available but not integrated)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/documents/{id}/content` | GET | Get document content |
| `/rag/stats` | GET | Get RAG system statistics |
| `/rag/warmup` | POST | Warmup embedding model |

---

## 🐛 Troubleshooting

### "Disconnected" Status
**Problem**: Connection status shows red/disconnected

**Solutions**:
1. Verify backend is running: `http://127.0.0.1:5000/health`
2. Check `.env` has correct `VITE_API_BASE` URL
3. Check for CORS errors in browser console
4. Click "Retry" button to reconnect

### Upload Fails
**Problem**: Document upload shows error

**Solutions**:
1. Check file format (PDF, DOCX, or TXT only)
2. Verify file size is reasonable (<50MB recommended)
3. Check backend logs for specific errors
4. Ensure backend has `/upload` endpoint enabled
5. If API key is required, set `VITE_API_KEY` in `.env`

### No Answers / Empty Responses
**Problem**: Questions return errors or empty answers

**Solutions**:
1. Wait for document status to show "indexed" (not just "uploaded")
2. Set an active document using "Set Active" button
3. Check that document content was properly extracted
4. Verify backend embedding model is loaded
5. Check backend logs for processing errors

### Sources Not Showing
**Problem**: Answers appear but no sources displayed

**Possible Causes**:
- Backend didn't find relevant chunks (low similarity)
- Query is too general or unrelated to document content
- Document chunking may have issues

**Solutions**:
- Try more specific questions related to document content
- Check that document was properly indexed (chunk count > 0)
- Verify backend RAG system is working correctly

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ChatBox.tsx           # Chat interface with sources display
│   │   └── ConnectionStatus.tsx  # Backend connection indicator
│   ├── hooks/
│   │   ├── useChat.ts            # Chat state management
│   │   ├── useDocuments.ts       # Document management
│   │   └── useBackendHealth.ts   # Health monitoring
│   ├── lib/
│   │   └── api.ts                # All API endpoint functions
│   ├── types/
│   │   └── api.ts                # TypeScript type definitions
│   └── App.tsx                   # Main application component
├── .env.example                  # Environment variable template
├── ESSENTIAL_ENDPOINTS.md        # API endpoint documentation
└── IMPLEMENTATION_SUMMARY.md     # Detailed implementation notes
```

---

## 🎯 Key Features

- ✅ **Real-time Document Management**: Upload, view, and delete documents
- ✅ **Intelligent Chat**: Ask questions with RAG-powered answers
- ✅ **Source Citations**: See which document chunks were used
- ✅ **Active Document Pattern**: Scope queries to specific documents
- ✅ **Connection Monitoring**: Auto-check backend health
- ✅ **Error Recovery**: Automatic retry on failures
- ✅ **Type-Safe**: Full TypeScript support
- ✅ **Modern UI**: Clean, responsive design with Tailwind CSS

---

## 🔐 Security Notes

- Never commit `.env` file to version control
- API key should be kept secret if using authentication
- CORS must be properly configured on backend
- Consider using HTTPS in production
- Rate limiting is handled by backend

---

## 📞 Need Help?

1. Check `IMPLEMENTATION_SUMMARY.md` for detailed technical information
2. Review `ESSENTIAL_ENDPOINTS.md` for API documentation
3. Check browser console for error messages
4. Review backend logs for server-side issues
5. Verify all environment variables are set correctly

---

## 🎉 You're Ready!

Your frontend is now fully integrated with the backend RAG chatbot. Start by uploading a document and asking questions about it. The system will automatically retrieve relevant information and provide sourced answers.

Happy chatting! 🚀
