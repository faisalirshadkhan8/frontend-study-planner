# Testing Checklist - Frontend Backend Integration

Use this checklist to verify all functionality is working correctly.

## ⚙️ Setup & Configuration

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created and configured
- [ ] `VITE_API_BASE` points to correct backend URL (default: `http://127.0.0.1:5000`)
- [ ] Backend server is running
- [ ] Frontend dev server started (`npm run dev`)

---

## 🔌 Connection & Health

- [ ] **Health Check on Startup**
  - [ ] Connection status indicator appears in sidebar
  - [ ] Status shows "✓ Connected" (green) when backend is available
  - [ ] Last check timestamp displayed

- [ ] **Connection Failure Handling**
  - [ ] Stop backend server
  - [ ] Status shows "⚠ Disconnected" (red) within 60 seconds
  - [ ] Error message displayed
  - [ ] "Retry" button appears
  - [ ] Click "Retry" button - should attempt reconnection
  - [ ] Restart backend - status should show connected again

---

## 📄 Document Management

### Upload Documents

- [ ] **PDF Upload**
  - [ ] Click upload zone and select PDF file
  - [ ] Document appears in list
  - [ ] Status changes from "uploaded" → "processed" → "indexed"
  - [ ] File size displayed correctly
  - [ ] Upload time shown
  - [ ] Chunk count displayed (> 0)

- [ ] **DOCX Upload**
  - [ ] Upload a DOCX file
  - [ ] Verify successful processing

- [ ] **TXT Upload**
  - [ ] Upload a TXT file
  - [ ] Verify successful processing

- [ ] **Drag & Drop**
  - [ ] Drag a file over upload zone
  - [ ] Upload zone highlights (blue border)
  - [ ] Drop file
  - [ ] File uploads successfully

- [ ] **Multiple Files**
  - [ ] Select multiple files at once
  - [ ] All files upload sequentially
  - [ ] All appear in document list

- [ ] **Invalid File Type**
  - [ ] Try uploading unsupported file (e.g., .jpg)
  - [ ] File should be rejected (check console)

- [ ] **Upload States**
  - [ ] "Uploading..." text appears during upload
  - [ ] Upload zone disabled during upload
  - [ ] Upload button shows progress

### Document Display

- [ ] **Document Cards**
  - [ ] Each document shows filename
  - [ ] File size displayed in KB/MB
  - [ ] Upload time shown (HH:MM format)
  - [ ] File type badge (PDF/DOC/TXT)
  - [ ] Status badge with color coding:
    - [ ] Green for "indexed"/"processed"
    - [ ] Amber/animated for "uploaded"
    - [ ] Red for "error"
  - [ ] Chunk count displayed

- [ ] **Document List**
  - [ ] Documents sorted (newest first)
  - [ ] List scrollable when many documents
  - [ ] Empty state shown when no documents

### Active Document

- [ ] **Set Active Document**
  - [ ] Click "Set Active" button on a document
  - [ ] Button changes to "✓ Active" with blue background
  - [ ] Document card highlighted with blue border
  - [ ] Footer shows active document filename
  - [ ] Other documents show "Set Active" button

- [ ] **Switch Active Document**
  - [ ] Click "Set Active" on a different document
  - [ ] Previous active document de-highlighted
  - [ ] New document becomes active
  - [ ] Footer updates with new filename

- [ ] **Clear Active Document**
  - [ ] (This would require additional UI - currently auto-sets on upload)

### Delete Document

- [ ] **Delete Confirmation**
  - [ ] Click "Delete" button
  - [ ] Confirmation dialog appears
  - [ ] Cancel - nothing happens
  - [ ] Confirm - document deleted

- [ ] **Delete Success**
  - [ ] Document removed from list
  - [ ] If was active document, active state cleared
  - [ ] Footer updates if active doc was deleted
  - [ ] Total document count decreases

- [ ] **Delete States**
  - [ ] "Deleting..." text during deletion
  - [ ] Button disabled during deletion

---

## 💬 Chat Functionality

### Asking Questions

- [ ] **Send Message**
  - [ ] Type question in input box
  - [ ] Press Enter - message sends
  - [ ] Click "Send" button - message sends
  - [ ] Input clears after sending
  - [ ] User message appears in chat

- [ ] **Loading State**
  - [ ] "Sending..." text on button
  - [ ] Spinner animation appears
  - [ ] Input disabled while loading
  - [ ] Send button disabled

- [ ] **Receive Response**
  - [ ] AI response appears after query
  - [ ] Response text readable and formatted
  - [ ] AI avatar shown on left
  - [ ] Message timestamp (implicit via scroll)

### Active Document Queries

- [ ] **With Active Document**
  - [ ] Set a document as active
  - [ ] Ask question about that document
  - [ ] Answer should be from that document
  - [ ] Sources should reference that document ID

- [ ] **Without Active Document**
  - [ ] Clear active document (or don't set one)
  - [ ] Ask question
  - [ ] Should query all documents (if backend supports)

### Sources Display

- [ ] **Source Cards Appear**
  - [ ] Sources section shown below AI response
  - [ ] "SOURCES" header displayed
  - [ ] Each source in separate card

- [ ] **Source Information**
  - [ ] Type badge displayed (retrieval/file/fallback)
  - [ ] Type badge color-coded:
    - [ ] Blue for "retrieval"
    - [ ] Green for "file"
    - [ ] Gray for "fallback"
  - [ ] Document ID shown (truncated)
  - [ ] Similarity score displayed (percentage)
  - [ ] Text snippet shown (if available)
  - [ ] File path shown (if available)

- [ ] **Multiple Sources**
  - [ ] Multiple source cards stack vertically
  - [ ] Each source clearly separated
  - [ ] All information visible

### Metadata Display

- [ ] **Metadata Section**
  - [ ] Metadata shown below sources (small text)
  - [ ] Model name displayed
  - [ ] Token count shown (if available)
  - [ ] "✓ Sources" or "⚠ No sources" indicator

### Error Handling

- [ ] **Network Error**
  - [ ] Disconnect backend during query
  - [ ] Error message appears in chat
  - [ ] Error styled with ⚠️ icon
  - [ ] Red error banner above input

- [ ] **Invalid Query**
  - [ ] Send empty message - should be blocked
  - [ ] Send very long message - should work
  - [ ] Special characters - should work

- [ ] **Backend Error**
  - [ ] Backend returns 500 error
  - [ ] Error message displayed to user
  - [ ] Can still send new queries

---

## 🎨 UI/UX Polish

### Visual Design

- [ ] **Layout**
  - [ ] Sidebar fixed width (not too wide/narrow)
  - [ ] Chat area flexible width
  - [ ] No horizontal scrolling
  - [ ] Proper spacing throughout

- [ ] **Colors & Theming**
  - [ ] Consistent color scheme
  - [ ] Status colors clear (green/yellow/red)
  - [ ] Good contrast for readability
  - [ ] Hover states on buttons

- [ ] **Animations**
  - [ ] Smooth scrolling in chat
  - [ ] Upload status pulse animation
  - [ ] Spinner on loading states
  - [ ] Connection status spinner when checking

### Responsiveness

- [ ] **Chat Scrolling**
  - [ ] Auto-scroll to bottom on new message
  - [ ] Manual scroll works
  - [ ] Scroll position maintained when typing

- [ ] **Document List Scrolling**
  - [ ] List scrollable when many documents
  - [ ] Scroll position maintained after actions

### User Feedback

- [ ] **Empty States**
  - [ ] "No documents yet" when list empty
  - [ ] Welcome message when no chat messages
  - [ ] Clear instructions for users

- [ ] **Loading Indicators**
  - [ ] Upload progress visible
  - [ ] Chat sending state clear
  - [ ] Document loading state shown
  - [ ] Health check shows "Checking..."

- [ ] **Success Feedback**
  - [ ] Visual confirmation on upload
  - [ ] Active document highlighted
  - [ ] Successful operations complete smoothly

- [ ] **Error Feedback**
  - [ ] Errors clearly visible
  - [ ] Error messages helpful
  - [ ] Recovery options provided (retry button)

---

## 🔍 Edge Cases

- [ ] **Large Files**
  - [ ] Upload 10MB+ file
  - [ ] Verify timeout doesn't occur
  - [ ] Check loading indicator

- [ ] **Many Documents**
  - [ ] Upload 20+ documents
  - [ ] List remains usable
  - [ ] Scrolling works smoothly
  - [ ] Performance acceptable

- [ ] **Long Conversations**
  - [ ] Send 50+ messages
  - [ ] Chat remains scrollable
  - [ ] No memory leaks (check DevTools)

- [ ] **Network Instability**
  - [ ] Intermittent backend connection
  - [ ] Reconnection works
  - [ ] No app crashes

- [ ] **Special Characters**
  - [ ] Upload file with special chars in name
  - [ ] Send message with emojis 😀
  - [ ] Send message with code snippets
  - [ ] All render correctly

---

## 🧪 Cross-Browser Testing (Optional)

- [ ] **Chrome/Edge** (Chromium)
  - [ ] All features work
  - [ ] No console errors

- [ ] **Firefox**
  - [ ] All features work
  - [ ] Styling correct

- [ ] **Safari** (if available)
  - [ ] All features work
  - [ ] No compatibility issues

---

## ✅ Final Checklist

- [ ] All Phase 1 features working (upload, ask, list, delete)
- [ ] All Phase 2 features working (sources, metadata, health)
- [ ] No TypeScript compilation errors
- [ ] No console errors in browser
- [ ] No memory leaks (check DevTools performance)
- [ ] App recovers gracefully from errors
- [ ] User experience is smooth and intuitive
- [ ] Documentation is clear and helpful

---

## 📊 Test Results

**Date Tested**: _______________  
**Tester**: _______________  
**Backend Version**: _______________  
**Frontend Version**: _______________  

**Overall Status**: ⬜ Pass | ⬜ Fail | ⬜ Needs Fixes

**Notes**:
```
[Add any issues, bugs, or observations here]
```

---

## 🐛 Known Issues

List any known issues or limitations:
1. _______________________________
2. _______________________________
3. _______________________________

---

## 📝 Additional Testing Notes

```
[Space for additional observations, performance notes, or suggestions]
```
