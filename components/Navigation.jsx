'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Navigation() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut({ redirect: false });
      // Manually redirect after signout
      router.push('/');
      // Force a page reload to ensure session is cleared
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (status === 'loading') {
    return <div className="navbar"><div className="container" style={{ textAlign: 'center', padding: '20px' }}>Loading...</div></div>;
  }

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <div>
          <Link href="/" className="navbar-brand">
            Invensis Learning
          </Link>
        </div>
        
        <div className="navbar-nav">
          <Link href="/" className="navbar-link">
            Home
          </Link>
          <Link href="/courses" className="navbar-link">
            Courses
          </Link>
          <Link href="/webinar" className="navbar-link">
            Webinars
          </Link>
          
          {session ? (
            <>
              <span style={{ color: '#6b7280', fontSize: '14px' }}>
                Welcome, {session.user.name}
              </span>
              <Link href="/dashboard" className="navbar-link">
                Dashboard
              </Link>
              <button
                onClick={handleSignOut}
                className="button button-secondary"
                style={{ fontSize: '14px', padding: '8px 16px' }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="navbar-link">
                Sign in
              </Link>
              <Link href="/register" className="button button-primary" style={{ fontSize: '14px', padding: '8px 16px' }}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}