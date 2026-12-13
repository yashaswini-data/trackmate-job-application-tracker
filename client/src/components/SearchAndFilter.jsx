import { Search, X } from 'lucide-react';
import { APPLICATION_STATUSES } from '../services/constants';

function SearchAndFilter({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onSortChange,
  onReset,
}) {
  const hasActiveFilters =
    searchTerm.trim() !== '' || statusFilter !== 'All' || sortOrder !== 'newest';

  return (
    <div className="card filter-bar">
      <div className="search-input-wrap">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search by company name or job role..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search applications by company name or job role"
        />
        {searchTerm && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <select
        className="filter-select"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter by application status"
      >
        <option value="All">All Statuses</option>
        {APPLICATION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select
        className="filter-select"
        value={sortOrder}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Sort by application date"
      >
        <option value="newest">Date: Newest First</option>
        <option value="oldest">Date: Oldest First</option>
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Reset
        </button>
      )}
    </div>
  );
}

export default SearchAndFilter;
