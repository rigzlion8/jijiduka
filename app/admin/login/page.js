'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
//import { authenticate } from '../../lib/auth';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const data = await response.json();
      
      if (response.ok) {
        if (data.role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          router.push('/products'); // Redirect to shop if not admin
        }
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setError('An error occurred during login');
      console.error('Login error:', err);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-full bg-black flex items-center justify-center mb-3">
            <span className="text-white text-3xl font-bold">F</span>
          </div>
          <h1 className="text-2xl font-extrabold mb-2 text-center tracking-tight">Admin Login</h1>
          <p className="text-gray-500 text-sm">Sign in to manage the store.</p>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition"
            required
          />
          <button
            type="submit"
            className="w-full bg-black text-white text-lg py-3 mt-2 rounded-lg hover:bg-gray-800 transition"
          >
            Login as Admin
          </button>
        </form>
      </div>
    </main>
  );
}