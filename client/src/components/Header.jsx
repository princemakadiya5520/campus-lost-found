import { Compass, LogOut, User } from 'lucide-react';

export default function Header({ stats, user, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Compass size={24} strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="brand-title">Campus Lost &amp; Found</h1>
            <p className="brand-subtitle">
              College item recovery portal — report, search, and reunite belongings
            </p>
          </div>
        </div>

        <div className="header-right">
          <div className="header-stats" aria-label="Report summary statistics">
            <div className="stat-pill">
              <span className="stat-dot" aria-hidden="true" />
              <span>Total</span>
              <strong>{stats.total}</strong>
            </div>
            <div className="stat-pill lost">
              <span className="stat-dot" aria-hidden="true" />
              <span>Lost</span>
              <strong>{stats.lost}</strong>
            </div>
            <div className="stat-pill found">
              <span className="stat-dot" aria-hidden="true" />
              <span>Found</span>
              <strong>{stats.found}</strong>
            </div>
          </div>

          {user && (
            <div className="user-bar">
              <span className="user-chip" title={user.email}>
                <User size={14} aria-hidden="true" />
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                className="btn-logout"
                onClick={onLogout}
                aria-label="Log out"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
