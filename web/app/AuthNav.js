'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from './AuthContext';

export default function AuthNav() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');

    try {
      await logout();
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <span>Checking session...</span>;
  }

  return (
    <div className="auth-nav">
      {user ? (
        <>
          <span>Signed in as {user.email}</span>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/register">Register</Link>
        </>
      )}

      {error && <span className="error">{error}</span>}
    </div>
  );
}
