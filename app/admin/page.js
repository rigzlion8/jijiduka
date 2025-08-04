import Link from 'next/link';

export default function AdminLoginPage() {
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
        <form className="space-y-5">
          <input
            type="email"
            placeholder="Admin Email"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition"
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition"
          />
          <button
            type="submit"
            className="w-full navbar-btn navbar-btn-login text-lg py-3 mt-2"
          >
            Login as Admin
          </button>
        </form>
      </div>
    </main>
  );
} 