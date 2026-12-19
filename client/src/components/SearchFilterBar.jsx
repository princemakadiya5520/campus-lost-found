import { LayoutGrid, List, Search, X } from 'lucide-react';

export default function SearchFilterBar({
  searchTerm,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  viewMode,
  onViewModeChange,
  resultCount,
  isLoading,
}) {
  return (
    <div className="toolbar-card">
      <div className="toolbar-top">
        <div className="search-box">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search reports by item name..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search reports by item name"
          />
          {searchTerm && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="view-toggle" role="group" aria-label="Layout view">
          <button
            type="button"
            className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={() => onViewModeChange('cards')}
            aria-pressed={viewMode === 'cards'}
          >
            <LayoutGrid size={15} />
            Cards
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
          >
            <List size={15} />
            Table
          </button>
        </div>
      </div>

      <div className="toolbar-bottom">
        <div className="filter-tabs" role="tablist" aria-label="Filter by report type">
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'all'}
            className={`filter-tab ${typeFilter === 'all' ? 'active' : ''}`}
            onClick={() => onTypeFilterChange('all')}
          >
            All Reports
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'lost'}
            className={`filter-tab ${typeFilter === 'lost' ? 'active-lost' : ''}`}
            onClick={() => onTypeFilterChange('lost')}
          >
            Lost
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'found'}
            className={`filter-tab ${typeFilter === 'found' ? 'active-found' : ''}`}
            onClick={() => onTypeFilterChange('found')}
          >
            Found
          </button>
        </div>

        <span className="results-meta" aria-live="polite">
          {isLoading
            ? 'Updating list...'
            : `Showing ${resultCount} ${resultCount === 1 ? 'report' : 'reports'}`}
        </span>
      </div>
    </div>
  );
}
