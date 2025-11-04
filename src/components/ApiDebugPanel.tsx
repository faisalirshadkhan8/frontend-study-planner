import React, { useState } from 'react';
import { api } from '../lib/api';

/**
 * Debug component to test API endpoints
 * Remove this component in production
 */
export const ApiDebugPanel: React.FC = () => {
  const [testResults, setTestResults] = useState<string>('');
  const [testing, setTesting] = useState(false);

  const testBackend = async () => {
    setTesting(true);
    setTestResults('Testing backend connection...\n\n');
    let results = 'Backend Diagnostic Results:\n\n';

    // Test 1: Health endpoint
    try {
      results += '1. Testing /health endpoint...\n';
      const health = await api.health();
      results += `   ✅ SUCCESS: ${JSON.stringify(health)}\n\n`;
    } catch (err: any) {
      results += `   ❌ FAILED: ${err.message}\n\n`;
    }

    // Test 2: Documents endpoint
    try {
      results += '2. Testing /documents endpoint...\n';
      const docs = await api.getDocuments();
      results += `   ✅ SUCCESS: Found ${docs.total} documents\n\n`;
    } catch (err: any) {
      results += `   ❌ FAILED: ${err.message}\n\n`;
    }

    // Test 3: Active document endpoint
    try {
      results += '3. Testing /active-document endpoint...\n';
      const active = await api.getActiveDocument();
      results += `   ✅ SUCCESS: Active doc = ${active.document_id || 'none'}\n\n`;
    } catch (err: any) {
      results += `   ❌ FAILED: ${err.message}\n\n`;
    }

    // Test 4: Upload endpoint (with test file)
    results += '4. Testing /upload endpoint...\n';
    results += '   ℹ️ Upload a file manually to test this endpoint\n\n';

    results += '\n=== Configuration ===\n';
    results += `API Base URL: ${import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000'}\n`;
    results += `API Key Set: ${!!import.meta.env.VITE_API_KEY ? 'Yes' : 'No'}\n`;

    setTestResults(results);
    setTesting(false);
  };

  const testUpload = async (file: File) => {
    setTestResults(`Testing upload for: ${file.name}\n\n`);
    try {
      const result = await api.uploadDocument(file);
      setTestResults(
        `✅ UPLOAD SUCCESS!\n\n` +
        `Document ID: ${result.document_id}\n` +
        `Filename: ${result.filename}\n` +
        `Chunks: ${result.chunks_indexed}\n` +
        `Total Docs: ${result.vector_store_stats.total_documents}\n` +
        `Total Vectors: ${result.vector_store_stats.total_vectors}\n`
      );
    } catch (err: any) {
      setTestResults(
        `❌ UPLOAD FAILED!\n\n` +
        `Error: ${err.message}\n\n` +
        `Check the browser console for more details.`
      );
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white rounded-lg shadow-2xl p-4 max-w-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold">🔧 API Debug Panel</h3>
      </div>

      <div className="space-y-2">
        <button
          onClick={testBackend}
          disabled={testing}
          className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-xs font-medium disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Backend Connection'}
        </button>

        <div className="relative">
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) testUpload(file);
            }}
            className="w-full px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-xs font-medium cursor-pointer"
            title="Test file upload"
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs font-medium">
            Test Upload (Select File)
          </div>
        </div>

        {testResults && (
          <pre className="mt-3 p-3 bg-gray-800 rounded text-[10px] leading-relaxed whitespace-pre-wrap overflow-auto max-h-96 border border-gray-700">
            {testResults}
          </pre>
        )}
      </div>

      <div className="mt-3 text-[9px] text-gray-400 border-t border-gray-700 pt-2">
        Check browser console (F12) for detailed logs
      </div>
    </div>
  );
};
