import { Inbox, Loader2, Search, Trash2 } from 'lucide-react';
import ItemCard from './ItemCard.jsx';
import { formatDisplayDate } from '../utils/date.js';

export default function ItemList({
  items,
  viewMode,
  isLoading,
  loadError,
  searchTerm,
  typeFilter,
  deletingId,
  onRequestDelete,
  onRetry,
  onResetFilters,
}) {
  if (isLoading && items.length === 0) {
    return (
      <div className="state-card">
        <div className="state-icon">
          <Loader2 size={22} className="spinner" />
        </div>
        <h3 className="state-title">Loading campus reports...</h3>
        <p className="state-text">Fetching the latest lost and found items from MongoDB.</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="state-card" role="alert">
        <div className="state-icon">
          <Inbox size={22} />
        </div>
        <h3 className="state-title">Could not load reports</h3>
        <p className="state-text">{loadError}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    const hasFilter = Boolean(searchTerm.trim()) || typeFilter !== 'all';
    return (
      <div className="state-card">
        <div className="state-icon">
          {hasFilter ? <Search size={22} /> : <Inbox size={22} />}
        </div>
        <h3 className="state-title">
          {hasFilter ? 'No matching reports found' : 'No reports yet'}
        </h3>
        <p className="state-text">
          {hasFilter
            ? 'Try searching with a different keyword or switching the report filter.'
            : 'Be the first to report a lost or found item using the form.'}
        </p>
        {hasFilter && (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Reset Search &amp; Filter
          </button>
        )}
      </div>
    );
  }

  if (viewMode === 'table') {
    return (
      <div className="table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Type</th>
              <th>Location</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isLost = item.type === 'lost';
              return (
                <tr key={item._id}>
                  <td>
                    <div className="table-item-name">{item.itemName}</div>
                    <div className="table-item-desc">{item.description}</div>
                  </td>
                  <td>
                    <span className={`type-badge ${isLost ? 'lost' : 'found'}`}>
                      <span className="type-badge-dot" aria-hidden="true" />
                      {item.type}
                    </span>
                  </td>
                  <td>{item.location}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {formatDisplayDate(item.date)}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-delete-ghost"
                      onClick={() => onRequestDelete(item)}
                      disabled={deletingId === item._id}
                      aria-label={`Remove report for ${item.itemName}`}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="cards-grid">
      {items.map((item) => (
        <ItemCard
          key={item._id}
          item={item}
          onRequestDelete={onRequestDelete}
          isDeleting={deletingId === item._id}
        />
      ))}
    </div>
  );
}
