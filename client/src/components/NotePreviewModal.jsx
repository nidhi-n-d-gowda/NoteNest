import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, Pin, Pencil, FileDown, FileText, Calendar, Clock } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatDateTime } from '../utils/dateUtils';
import { SAFE_MARKDOWN_COMPONENTS } from '../utils/constants';
import { exportNotesToPDF, exportNotesToMarkdown } from '../utils/exportNotes';

const NotePreviewModal = ({ note, onClose, onEdit, onTogglePin }) => {
  if (!note) return null;

  const handleExportPdf = () => {
    try {
      const safeName = (note.title || 'Note').replace(/[^a-z0-9-_]+/gi, '_');
      exportNotesToPDF([note], `${safeName}.pdf`);
      toast.success('Note exported as PDF');
    } catch (err) {
      toast.error(err.message || 'Failed to export PDF');
    }
  };

  const handleExportMd = () => {
    try {
      const safeName = (note.title || 'Note').replace(/[^a-z0-9-_]+/gi, '_');
      exportNotesToMarkdown([note], `${safeName}.md`);
      toast.success('Note exported as Markdown');
    } catch (err) {
      toast.error(err.message || 'Failed to export Markdown');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-container modal-lg"
        style={{ backgroundColor: note.colour || '#FFFFFF' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header preview-modal-header">
          <div className="preview-title-wrap">
            <h2>{note.title}</h2>
            <div className="preview-meta">
              <span>
                <Calendar size={13} /> Created {formatDateTime(note.createdAt)}
              </span>
              <span>
                <Clock size={13} /> Updated {formatDateTime(note.updatedAt)}
              </span>
            </div>
          </div>
          <div className="modal-header-actions">
            <button
              type="button"
              className={`pin-toggle-btn ${note.pinned ? 'active' : ''}`}
              onClick={() => onTogglePin(note)}
            >
              <Pin size={15} />
              <span>{note.pinned ? 'Pinned' : 'Pin'}</span>
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close preview">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="preview-modal-body">
          {note.tags && note.tags.length > 0 && (
            <div className="preview-tags">
              {note.tags.map((tag) => (
                <span key={tag} className="note-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="markdown-preview-content">
            {note.content && note.content.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={SAFE_MARKDOWN_COMPONENTS}>
                {note.content}
              </ReactMarkdown>
            ) : (
              <p className="preview-empty-hint">This note has no content yet.</p>
            )}
          </div>
        </div>

        <div className="modal-footer preview-modal-footer">
          <div className="preview-export-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportPdf}>
              <FileDown size={15} />
              <span>Export PDF</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportMd}>
              <FileText size={15} />
              <span>Export .md</span>
            </button>
          </div>

          <div className="preview-main-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(note);
              }}
            >
              <Pencil size={15} />
              <span>Edit Note</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotePreviewModal;
