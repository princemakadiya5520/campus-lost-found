import { Calendar, MapPin, Trash2, User } from 'lucide-react';
import { formatDisplayDate } from '../utils/date.js';

export default function ItemCard({ item, onRequestDelete, isDeleting }) {
  const isLost = item.type === 'lost';

  return (
    <article className="item-card">
      <div className="item-card-header">
        <h3 className="item-title">{item.itemName}</h3>
        <span className={`type-badge ${isLost ? 'lost' : 'found'}`}>
          <span className="type-badge-dot" aria-hidden="true" />
          {item.type}
        </span>
      </div>

      <p className="item-description">{item.description}</p>

      <div className="item-meta">
        <div className="meta-row" title={item.location}>
          <MapPin size={14} aria-hidden="true" />
          <span>{item.location}</span>
        </div>
        <div className="meta-row">
          <Calendar size={14} aria-hidden="true" />
          <span>{formatDisplayDate(item.date)}</span>
        </div>
        {item.reporterName && (
          <div className="meta-row">
            <User size={14} aria-hidden="true" />
            <span>Posted by {item.reporterName}</span>
          </div>
        )}
      </div>

      <div className="item-card-footer">
        <button
          type="button"
          className="btn-delete-ghost"
          onClick={() => onRequestDelete(item)}
          disabled={isDeleting}
          aria-label={`Remove report for ${item.itemName}`}
        >
          <Trash2 size={14} />
          Remove Report
        </button>
      </div>
    </article>
  );
}
