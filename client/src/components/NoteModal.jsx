import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  X,
  Pin,
  Eye,
  Edit3,
  Heading,
  Bold,
  Italic,
  List,
  ListOrdered,
  Link2,
  Code,
  Plus,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { NOTE_COLOURS, SAFE_MARKDOWN_COMPONENTS } from '../utils/constants';

const NoteModal = ({ isOpen, onClose, onSave, editingNote }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [colour, setColour] = useState('#FFFFFF');
  const [pinned, setPinned] = useState(false);
  const [editorMode, setEditorMode] = useState('edit'); // 'edit' | 'preview'
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const textareaRef = useRef(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (editingNote) {
        setTitle(editingNote.title || '');
        setContent(editingNote.content || '');
        setTags(Array.isArray(editingNote.tags) ? editingNote.tags : []);
        setColour(editingNote.colour || '#FFFFFF');
        setPinned(Boolean(editingNote.pinned));
      } else {
        setTitle('');
        setContent('');
        setTags([]);
        setColour('#FFFFFF');
        setPinned(false);
      }
      setTagInput('');
      setEditorMode('edit');
      setValidationError('');
      setIsSubmitting(false);

      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 60);
    }
  }, [isOpen, editingNote]);

  if (!isOpen) return null;

  const handleAddTag = (rawValue) => {
    const cleaned = (rawValue ?? tagInput).trim().replace(/^#/, '');
    if (!cleaned) return;
    if (cleaned.length > 30) {
      setValidationError('Each tag must be 30 characters or less.');
      return;
    }
    if (tags.length >= 20) {
      setValidationError('You can add up to 20 tags per note.');
      return;
    }
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
    setValidationError('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const insertMarkdown = (before, after = '', placeholder = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.slice(start, end) || placeholder;
    const updated =
      content.slice(0, start) + before + selectedText + after + content.slice(end);

    setContent(updated);
    setEditorMode('edit');

    setTimeout(() => {
      textarea.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selectedText.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    }, 10);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Note title is required and cannot be empty.');
      titleInputRef.current?.focus();
      return;
    }

    if (trimmedTitle.length > 200) {
      setValidationError('Note title cannot exceed 200 characters.');
      return;
    }

    // Include any pending tag typed in input
    let finalTags = [...tags];
    const pendingTag = tagInput.trim().replace(/^#/, '');
    if (pendingTag && !finalTags.includes(pendingTag) && finalTags.length < 20) {
      finalTags.push(pendingTag);
    }

    setIsSubmitting(true);
    setValidationError('');

    try {
      await onSave({
        title: trimmedTitle,
        content,
        tags: finalTags,
        colour,
        pinned,
      });
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to save note. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{editingNote ? 'Edit Note' : 'Create New Note'}</h2>
            <p className="modal-subtitle">
              Supports Markdown formatting, tags, colour coding, and live sync
            </p>
          </div>
          <div className="modal-header-actions">
            <button
              type="button"
              className={`pin-toggle-btn ${pinned ? 'active' : ''}`}
              onClick={() => setPinned((p) => !p)}
              title={pinned ? 'Unpin note' : 'Pin note to top'}
            >
              <Pin size={16} />
              <span>{pinned ? 'Pinned' : 'Pin Note'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close modal"
              disabled={isSubmitting}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {validationError && (
            <div className="form-error-banner" role="alert">
              <AlertCircle size={17} />
              <span>{validationError}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="note-title">
              Note Title <span className="required-star">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="note-title"
              type="text"
              className="form-input"
              placeholder="e.g., Daily Routine, Project Architecture..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError('');
              }}
              maxLength={200}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <div className="editor-header-row">
              <label htmlFor="note-content">Note Content (Markdown)</label>
              <div className="editor-mode-switch" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorMode === 'edit'}
                  className={`mode-btn ${editorMode === 'edit' ? 'active' : ''}`}
                  onClick={() => setEditorMode('edit')}
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorMode === 'preview'}
                  className={`mode-btn ${editorMode === 'preview' ? 'active' : ''}`}
                  onClick={() => setEditorMode('preview')}
                >
                  <Eye size={14} />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {editorMode === 'edit' ? (
              <div className="markdown-editor-box">
                <div className="markdown-toolbar">
                  <button
                    type="button"
                    onClick={() => insertMarkdown('# ', '', 'Heading')}
                    title="Heading"
                  >
                    <Heading size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('**', '**', 'bold text')}
                    title="Bold"
                  >
                    <Bold size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('*', '*', 'italic text')}
                    title="Italic"
                  >
                    <Italic size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('\n- ', '', 'List item')}
                    title="Bullet List"
                  >
                    <List size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('\n1. ', '', 'List item')}
                    title="Numbered List"
                  >
                    <ListOrdered size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('[', '](https://example.com)', 'link text')}
                    title="Link"
                  >
                    <Link2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('\n```\n', '\n```\n', 'code here')}
                    title="Code Block"
                  >
                    <Code size={15} />
                  </button>
                </div>

                <textarea
                  ref={textareaRef}
                  id="note-content"
                  className="markdown-textarea"
                  rows={8}
                  placeholder={`Write your note in Markdown...\n\n# Daily Routine\n- Wake up early.\n- Complete assignments.`}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            ) : (
              <div className="markdown-preview-box">
                {content.trim() ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={SAFE_MARKDOWN_COMPONENTS}
                  >
                    {content}
                  </ReactMarkdown>
                ) : (
                  <p className="preview-empty-hint">
                    Nothing to preview yet. Switch to Edit to write your note.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="form-row-split">
            <div className="form-group">
              <label htmlFor="note-tags">Tags ({tags.length}/20)</label>
              <div className="tag-input-row">
                <input
                  id="note-tags"
                  type="text"
                  className="form-input"
                  placeholder="Add a tag and press Enter..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleAddTag()}
                  disabled={isSubmitting || !tagInput.trim()}
                >
                  <Plus size={15} />
                  <span>Add</span>
                </button>
              </div>
              {tags.length > 0 && (
                <div className="modal-tags-list">
                  {tags.map((tag) => (
                    <span key={tag} className="modal-tag-chip">
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Note Colour</label>
              <div className="colour-picker">
                {NOTE_COLOURS.map((swatch) => {
                  const isSelected = colour.toUpperCase() === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      className={`colour-swatch ${isSelected ? 'selected' : ''}`}
                      style={{ backgroundColor: swatch.hex }}
                      onClick={() => setColour(swatch.hex)}
                      title={swatch.name}
                      aria-label={`Select ${swatch.name} colour`}
                    >
                      {isSelected && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>{editingNote ? 'Updating...' : 'Saving...'}</span>
                </>
              ) : (
                <span>{editingNote ? 'Update Note' : 'Save Note'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteModal;
