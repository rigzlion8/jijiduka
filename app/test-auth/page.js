'use client';
import { useState, useEffect } from 'react';
import { useUser } from '@/components/auth/UserContext';

export default function TestAuthPage() {
  const { user, loading } = useUser();
  const [debugInfo, setDebugInfo] = useState({});
  const [testResult, setTestResult] = useState('');

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/debug');
      const data = await response.json();
      setDebugInfo(data);
    } catch (error) {
      console.error('Error checking auth status:', error);
      setDebugInfo({ error: error.message });
    }
  };

  const testLogin = async () => {
    try {
      setTestResult('Testing login...');
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'rigzlion@gmail.com',
          password: 'admin123'
        }),
        credentials: 'include'
      });
      
      const data = await response.json();
      setTestResult(`Login response: ${JSON.stringify(data, null, 2)}`);
      
      // Check auth status after login
      setTimeout(checkAuthStatus, 1000);
    } catch (error) {
      setTestResult(`Login error: ${error.message}`);
    }
  };

  const testLogout = async () => {
    try {
      setTestResult('Testing logout...');
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      
      const data = await response.json();
      setTestResult(`Logout response: ${JSON.stringify(data, null, 2)}`);
      
      // Check auth status after logout
      setTimeout(checkAuthStatus, 1000);
    } catch (error) {
      setTestResult(`Logout error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Authentication Debug Page</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* User Context Info */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">User Context</h2>
            <div className="space-y-2">
              <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
              <p><strong>User:</strong> {user ? user.email : 'None'}</p>
              <p><strong>User ID:</strong> {user?._id || 'None'}</p>
              <p><strong>Role:</strong> {user?.role || 'None'}</p>
            </div>
          </div>

          {/* Debug Info */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Debug Info</h2>
            <div className="space-y-2">
              <p><strong>Token Exists:</strong> {debugInfo.tokenExists ? 'Yes' : 'No'}</p>
              <p><strong>Token Valid:</strong> {debugInfo.tokenValid ? 'Yes' : 'No'}</p>
              <p><strong>JWT Secret:</strong> {debugInfo.jwtSecretExists ? 'Set' : 'Missing'}</p>
              <p><strong>Cookies:</strong> {debugInfo.allCookies?.length || 0}</p>
            </div>
            <button 
              onClick={checkAuthStatus}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Refresh Debug Info
            </button>
          </div>
        </div>

        {/* Test Buttons */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Test Actions</h2>
          <div className="space-x-4">
            <button 
              onClick={testLogin}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Test Login
            </button>
            <button 
              onClick={testLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Test Logout
            </button>
          </div>
        </div>

        {/* Test Result */}
        {testResult && (
          <div className="mt-8 bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Test Result</h2>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {testResult}
            </pre>
          </div>
        )}

        {/* Raw Debug Info */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Raw Debug Info</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
} 