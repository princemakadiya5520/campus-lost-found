import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Header from './components/Header.jsx';
import AlertBanner from './components/AlertBanner.jsx';
import ReportForm from './components/ReportForm.jsx';
import SearchFilterBar from './components/SearchFilterBar.jsx';
import ItemList from './components/ItemList.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import AuthPage from './components/AuthPage.jsx';
import { createItem, deleteItem, fetchItems } from './api/itemsApi.js';
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  setStoredToken,
} from './api/authApi.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authNotice, setAuthNotice] = useState('');

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [alert, setAlert] = useState(null);

  // Restore saved login session on initial load
  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const data = await fetchCurrentUser(token);
        if (!cancelled) {
          setUser(data.user);
        }
      } catch (err) {
        if (!cancelled) {
          clearStoredToken();
          setUser(null);
          if (err.status === 401) {
            setAuthNotice('Your session expired. Please log in again.');
          }
        }
      } finally {
        if (!cancelled) {
          setAuthChecking(false);
        }
      }
    }
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounce search input so we avoid spamming the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Auto-dismiss success alerts after 5 seconds
  useEffect(() => {
    if (!alert || alert.kind !== 'success') return;
    const timer = setTimeout(() => setAlert(null), 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  const activeRequestRef = useRef(null);

  const loadReports = useCallback(async (searchValue, typeValue) => {
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }
    const controller = new AbortController();
    activeRequestRef.current = controller;

    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchItems({
        search: searchValue,
        type: typeValue,
        signal: controller.signal,
      });
      setItems(data.items || []);
      setStats(data.stats || { total: 0, lost: 0, found: 0 });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setLoadError(err.message || 'Unable to load reports.');
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    loadReports(debouncedSearch, typeFilter);
    return () => {
      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }
    };
  }, [user, debouncedSearch, typeFilter, loadReports]);

  function handleAuthenticated({ token, user: nextUser, message }) {
    setStoredToken(token);
    setAuthNotice('');
    setUser(nextUser);
    setAlert({
      kind: 'success',
      message: message || `Welcome, ${nextUser.name}!`,
    });
  }

  function handleLogout(notice = '') {
    clearStoredToken();
    if (activeRequestRef.current) {
      activeRequestRef.current.abort();
    }
    setUser(null);
    setPendingDelete(null);
    setAlert(null);
    setItems([]);
    setStats({ total: 0, lost: 0, found: 0 });
    setSearchTerm('');
    setDebouncedSearch('');
    setTypeFilter('all');
    setAuthNotice(typeof notice === 'string' ? notice : '');
  }

  async function handleCreateReport(payload) {
    setIsSubmitting(true);
    setAlert(null);
    try {
      const result = await createItem(payload);
      setAlert({
        kind: 'success',
        message: result.message || 'Report submitted successfully.',
      });
      await loadReports(debouncedSearch, typeFilter);
      return { ok: true };
    } catch (err) {
      if (err.status === 401) {
        handleLogout(err.message || 'Session expired. Please log in again.');
        return { ok: false };
      }
      setAlert({
        kind: 'error',
        message: err.message || 'Failed to submit report. Please check your input.',
      });
      return { ok: false, fields: err.fields || null };
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setDeletingId(target._id);
    setAlert(null);
    try {
      const result = await deleteItem(target._id);
      setPendingDelete(null);
      setAlert({
        kind: 'success',
        message: result.message || 'Report removed.',
      });
      await loadReports(debouncedSearch, typeFilter);
    } catch (err) {
      if (err.status === 401) {
        handleLogout(err.message || 'Session expired. Please log in again.');
        return;
      }
      setAlert({
        kind: 'error',
        message: err.message || 'Failed to remove report.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  function handleResetFilters() {
    setSearchTerm('');
    setDebouncedSearch('');
    setTypeFilter('all');
  }

  if (authChecking) {
    return (
      <div className="auth-shell">
        <div className="state-card" style={{ borderStyle: 'solid' }}>
          <div className="state-icon">
            <Loader2 size={22} className="spinner" />
          </div>
          <h3 className="state-title">Checking session...</h3>
          <p className="state-text">Loading Campus Lost &amp; Found Portal.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage onAuthenticated={handleAuthenticated} initialMessage={authNotice} />
    );
  }

  return (
    <div className="app-shell">
      <Header stats={stats} user={user} onLogout={() => handleLogout('')} />

      <main className="page-container">
        <AlertBanner alert={alert} onDismiss={() => setAlert(null)} />

        <div className="portal-grid">
          <ReportForm onSubmit={handleCreateReport} isSubmitting={isSubmitting} />

          <section className="reports-section" aria-label="Lost and found reports">
            <SearchFilterBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              typeFilter={typeFilter}
              onTypeFilterChange={setTypeFilter}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              resultCount={items.length}
              isLoading={isLoading}
            />

            <ItemList
              items={items}
              viewMode={viewMode}
              isLoading={isLoading}
              loadError={loadError}
              searchTerm={searchTerm}
              typeFilter={typeFilter}
              deletingId={deletingId}
              onRequestDelete={setPendingDelete}
              onRetry={() => loadReports(debouncedSearch, typeFilter)}
              onResetFilters={handleResetFilters}
            />
          </section>
        </div>
      </main>

      <ConfirmModal
        item={pendingDelete}
        isDeleting={Boolean(deletingId)}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
