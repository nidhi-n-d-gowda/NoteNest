import { Pin, Pencil, Trash2, Eye, Clock, Calendar } from 'lucide-react';
import { formatDate, getRelativeTime, isRecentlyUpdated } from '../utils/dateUtils';

const stripMarkdownForPreview = (content = '') => {
  return content
    .replace(/```[\s\S]*?```/g, '[Code Block]')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*+]\s+/gm, '• ')
    .trim();
};

const NoteCard = ({
  note,
  onEdit,
  onDelete,
  onTogglePin,
  onPreview,
  onTagClick,
}) => {
  const recent = isRecentlyUpdated(note.updatedAt);
  const previewText = stripMarkdownForPreview(note.content);

  // Vary card preview length slightly for organic card heights
  const isLongContent = previewText.length > 160;

  return (
    <article
      className={`note-card ${note.pinned ? 'note-card-pinned' : ''}`}
      style={{ backgroundColor: note.colour || '#FFFFFF' }}
    >
      <div
        className="note-card-colour-strip"
        style={{
          backgroundColor: note.pinned ? 'var(--accent)' : 'var(--primary)',
        }}
      />

      <div className="note-card-header">
        <div className="note-card-badges">
          <span
            className="colour-dot"
            style={{ backgroundColor: note.colour || '#FFFFFF' }}
            title={`Card colour: ${note.colour || '#FFFFFF'}`}
          />
          {recent && (
            <span className="recent-badge" title="Updated within the last 24 hours">
              <Clock size={11} />
              <span>Recent</span>
            </span>
          )}
        </div>

        <button
          type="button"
          className={`pin-btn ${note.pinned ? 'pinned' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(note);
          }}
          title={note.pinned ? 'Unpin note' : 'Pin note to top'}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
        >
          <Pin size={16} />
        </button>
      </div>

      <div
        className="note-card-body"
        onClick={() => onPreview(note)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPreview(note);
          }
        }}
      >
        <h3 className="note-card-title">{note.title}</h3>
        <p className={`note-card-preview ${isLongContent ? 'tall' : ''}`}>
          {previewText || <span className="muted-italic">No content yet...</span>}
        </p>
      </div>

      {note.tags && note.tags.length > 0 && (
        <div className="note-card-tags">
          {note.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="note-tag"
              onClick={(e) => {
                e.stopPropagation();
                onTagClick(tag);
              }}
              title={`Filter by #${tag}`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className="note-card-footer">
        <div className="note-dates">
          <span title={`Created: ${formatDate(note.createdAt)}`}>
            <Calendar size={12} />
            {formatDate(note.createdAt)}
          </span>
          <span className="dot-sep">•</span>
          <span title={`Updated: ${formatDate(note.updatedAt)}`}>
            Updated {getRelativeTime(note.updatedAt)}
          </span>
        </div>

        <div className="note-card-actions">
          <button
            type="button"
            className="card-action-btn"
            onClick={() => onPreview(note)}
            title="Preview Markdown"
            aria-label={`Preview ${note.title}`}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="card-action-btn"
            onClick={() => onEdit(note)}
            title="Edit note"
            aria-label={`Edit ${note.title}`}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="card-action-btn danger"
            onClick={() => onDelete(note)}
            title="Delete note"
            aria-label={`Delete ${note.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
