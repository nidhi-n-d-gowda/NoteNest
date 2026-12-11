import { useState, useEffect } from 'react';
import { X, FileDown, FileText, CheckSquare, Square } from 'lucide-react';
import { toast } from 'react-toastify';
import { exportNotesToPDF, exportNotesToMarkdown } from '../utils/exportNotes';

const ExportModal = ({ isOpen, onClose, allNotes, filteredNotes }) => {
  const [scope, setScope] = useState('all'); // 'all' | 'filtered' | 'custom'
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setScope(filteredNotes.length !== allNotes.length ? 'filtered' : 'all');
      setSelectedIds(filteredNotes.map((n) => n._id));
    }
  }, [isOpen, allNotes.length, filteredNotes]);

  if (!isOpen) return null;

  const getTargetNotes = () => {
    if (scope === 'all') return allNotes;
    if (scope === 'filtered') return filteredNotes;
    return allNotes.filter((n) => selectedIds.includes(n._id));
  };

  const toggleNoteSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const targetNotes = getTargetNotes();

  const handleExportPDF = () => {
    try {
      exportNotesToPDF(targetNotes, 'NoteNest-Export.pdf');
      toast.success(`Exported ${targetNotes.length} note(s) as PDF`);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to export PDF');
    }
  };

  const handleExportMarkdown = () => {
    try {
      exportNotesToMarkdown(targetNotes, 'NoteNest-Export.md');
      toast.success(`Exported ${targetNotes.length} note(s) as Markdown (.md)`);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to export Markdown');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Export Notes</h2>
            <p className="modal-subtitle">
              Download your notes as a formatted PDF or Markdown (.md) file
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="export-modal-body">
          <div className="export-scope-options">
            <label className={`scope-option ${scope === 'all' ? 'active' : ''}`}>
              <input
                type="radio"
                name="exportScope"
                value="all"
                checked={scope === 'all'}
                onChange={() => setScope('all')}
              />
              <span>All Notes ({allNotes.length})</span>
            </label>

            <label className={`scope-option ${scope === 'filtered' ? 'active' : ''}`}>
              <input
                type="radio"
                name="exportScope"
                value="filtered"
                checked={scope === 'filtered'}
                onChange={() => setScope('filtered')}
              />
              <span>Current View ({filteredNotes.length})</span>
            </label>

            <label className={`scope-option ${scope === 'custom' ? 'active' : ''}`}>
              <input
                type="radio"
                name="exportScope"
                value="custom"
                checked={scope === 'custom'}
                onChange={() => setScope('custom')}
              />
              <span>Select Notes ({selectedIds.length})</span>
            </label>
          </div>

          {scope === 'custom' && (
            <div className="export-custom-list">
              {allNotes.length === 0 ? (
                <p className="muted-italic">No notes available.</p>
              ) : (
                allNotes.map((note) => {
                  const checked = selectedIds.includes(note._id);
                  return (
                    <button
                      key={note._id}
                      type="button"
                      className={`export-note-check ${checked ? 'checked' : ''}`}
                      onClick={() => toggleNoteSelection(note._id)}
                    >
                      {checked ? <CheckSquare size={16} /> : <Square size={16} />}
                      <span className="export-note-title">{note.title}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}

          <div className="export-format-cards">
            <button
              type="button"
              className="export-format-card"
              onClick={handleExportPDF}
              disabled={targetNotes.length === 0}
            >
              <div className="export-format-icon pdf">
                <FileDown size={24} />
              </div>
              <div className="export-format-info">
                <h4>Export as PDF</h4>
                <p>Clean multi-page document with titles, tags, dates & content</p>
              </div>
            </button>

            <button
              type="button"
              className="export-format-card"
              onClick={handleExportMarkdown}
              disabled={targetNotes.length === 0}
            >
              <div className="export-format-icon md">
                <FileText size={24} />
              </div>
              <div className="export-format-info">
                <h4>Export as Markdown (.md)</h4>
                <p>Portable plain-text Markdown preserving all headings & code</p>
              </div>
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
