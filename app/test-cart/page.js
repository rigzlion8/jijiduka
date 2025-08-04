'use client';
import { useUser } from '@/components/auth/UserContext';
import AuthCheck from '@/components/auth/AuthCheck';

export default function TestCartPage() {
  const { user, loading } = useUser();

  return (
    <AuthCheck>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <h1 className="text-2xl font-bold mb-4">Test Cart Page</h1>
          
          <div className="space-y-4">
            <div>
              <strong>Loading:</strong> {loading ? 'Yes' : 'No'}
            </div>
            
            <div>
              <strong>User:</strong> {user ? user.email : 'Not logged in'}
            </div>
            
            <div>
              <strong>User ID:</strong> {user?._id || 'N/A'}
            </div>
            
            <div>
              <strong>Role:</strong> {user?.role || 'N/A'}
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-green-100 text-green-800 rounded">
            ✅ If you can see this page, authentication is working!
          </div>
        </div>
      </div>
    </AuthCheck>
  );
} 