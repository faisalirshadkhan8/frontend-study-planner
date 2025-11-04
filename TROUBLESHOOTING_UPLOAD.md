# Troubleshooting 400 Bad Request on File Upload

## Common Causes & Solutions

### 1. **Backend Not Running or Wrong URL**

**Check**: Is your backend running on `http://localhost:5000`?

**Test**:
```bash
curl http://localhost:5000/health
```

**Expected**: `{"status":"healthy","timestamp":"..."}`

**Fix**: Start your backend server first.

---

### 2. **Field Name Mismatch**

**Issue**: Backend expects field name `"file"` exactly.

**Check**: Our code already uses `formData.append('file', file)` ✅

---

### 3. **Missing File or Empty Request**

**Issue**: File is null/undefined or FormData is empty.

**Check Browser Console**:
- Look for the upload log showing file details
- Verify file.name, file.type, file.size are present

---

### 4. **CORS Issues**

**Issue**: Backend not allowing requests from frontend origin.

**Symptoms**: Browser console shows CORS error (not 400).

**Backend Fix** (Flask):
```python
from flask_cors import CORS
CORS(app, origins=["http://localhost:5173"])  # Your frontend URL
```

---

### 5. **File Type Not Supported**

**Issue**: Backend only accepts certain file types.

**Check**: Are you uploading PDF, DOCX, or TXT?

**Backend Check**: Look at backend logs for validation errors.

---

### 6. **API Key Required**

**Issue**: Backend requires `X-API-Key` header but not provided.

**Fix**: Add to `.env`:
```env
VITE_API_KEY=your-backend-api-key
```

---

### 7. **File Size Too Large**

**Issue**: File exceeds backend's size limit.

**Check**: Backend logs for size limit errors.

**Backend Fix** (Flask):
```python
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB
```

---

### 8. **Wrong Content-Type Header**

**Issue**: Manually setting `Content-Type: application/json` on FormData request.

**Fix**: ✅ Already fixed - we don't set Content-Type, browser does it automatically.

---

## Debugging Steps

### Step 1: Check Browser Console

After clicking upload, check:
1. **Upload log**: Should show file details
2. **Upload response log**: Shows status code
3. **API Error log**: Shows detailed error

### Step 2: Check Network Tab

1. Open DevTools → Network tab
2. Upload a file
3. Find the `upload` request
4. Check:
   - **Request URL**: Should be `http://localhost:5000/upload`
   - **Request Method**: POST
   - **Request Headers**: Should have `Content-Type: multipart/form-data; boundary=...`
   - **Request Payload**: Should show the file
   - **Response**: Check the error message

### Step 3: Test Backend Directly

Use curl or Postman:

```bash
curl -X POST http://localhost:5000/upload \
  -F "file=@/path/to/test.pdf"
```

If this works, issue is in frontend. If this fails, issue is in backend.

### Step 4: Check Backend Logs

Look at your Flask/backend console output for:
- Error messages
- Stack traces
- Validation failures

---

## Quick Fixes to Try

### Fix 1: Update .env URL
```env
# Try 127.0.0.1 instead of localhost
VITE_API_BASE=http://127.0.0.1:5000
```

### Fix 2: Restart Development Server
```bash
# Stop dev server (Ctrl+C)
npm run dev
```

### Fix 3: Clear Browser Cache
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### Fix 4: Check Backend Endpoint
Ensure backend has `/upload` endpoint that:
- Accepts POST requests
- Expects `multipart/form-data`
- Has field name `file`

---

## What to Share for Help

If still stuck, share:

1. **Browser Console Output** (entire log)
2. **Network Tab** → upload request → Copy as cURL
3. **Backend Logs** (server console output)
4. **Backend Code** (upload endpoint)

---

## Example Backend Code (Flask)

```python
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS

@app.route('/upload', methods=['POST'])
def upload():
    # Check if file is present
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    # Check if file is empty
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Check file type
    allowed_types = ['application/pdf', 'text/plain', 
                     'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if file.content_type not in allowed_types:
        return jsonify({'error': f'File type {file.content_type} not supported'}), 400
    
    # Process file...
    # ...
    
    return jsonify({
        'message': 'File uploaded successfully',
        'document_id': 'doc123',
        'filename': file.filename,
        'chunks_indexed': 10,
        'vector_store_stats': {
            'total_documents': 1,
            'total_vectors': 10
        }
    }), 200

if __name__ == '__main__':
    app.run(port=5000, debug=True)
```

---

## Next Steps

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try uploading a file
4. Look at the logs we added
5. Share the error message here

The logs will show:
- File details being uploaded
- Response status code
- Detailed error message from backend
