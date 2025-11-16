import { requireAuth } from "../../lib/auth-helpers";
import Navigation from "../../components/Navigation";

export default async function Dashboard() {
  const session = await requireAuth();

  return (
    <div>
      {/* <Navigation /> */}
      <div className="container" style={{ padding: '40px 20px' }}>
        <div className="card">
          <div className="page-header">
            <h1 className="page-title">
              Welcome to your Dashboard
            </h1>
            <p className="page-subtitle">
              Hello {session.user.name}! You're successfully authenticated.
            </p>
          </div>
          
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', padding: '20px', marginTop: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1d4ed8', marginBottom: '12px' }}>
              Authentication Status
            </h3>
            <ul style={{ color: '#1d4ed8', paddingLeft: '20px' }}>
              <li>✓ User authenticated</li>
              <li>✓ Role: {session.user.role}</li>
              <li>✓ Email: {session.user.email}</li>
              <li>✓ Name: {session.user.name}</li>
            </ul>
          </div>
          
          <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <a href="/courses" className="button button-primary">
              Browse Courses
            </a>
            <a href="/webinar" className="button button-secondary">
              View Webinars
            </a>
            <a href="/blog" className="button button-secondary">
              Read Blog
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}