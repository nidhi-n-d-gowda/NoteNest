import { useState, useMemo } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Pin, Clock, Sparkles, AlertCircle, RefreshCw, X } from 'lucide-react';

import { useNotes } from './hooks/useNotes';
import { isRecentlyUpdated } from './utils/dateUtils';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import NoteCard from './components/NoteCard';
import NoteModal from './components/NoteModal';
import NotePreviewModal from './components/NotePreviewModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ExportModal from './components/ExportModal';
import EmptyState from './components/EmptyState';
import LoadingState from './components/LoadingState';

function App() {
  const {
    notes,
    loading,
    error,
    isSocketConnected,
    reloadNotes,
    createNote,
    updateNote,
    togglePinNote,
    deleteNote,
  } = useNotes();

  const [activeView, setActiveView] = useState('all'); // 'all' | 'pinned' | 'recent' | 'tags'
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal states
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [previewNote, setPreviewNote] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Compute unique tags with counts
  const allTags = useMemo(() => {
    const tagMap = new Map();
    notes.forEach((note) => {
      (note.tags || []).forEach((tag) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });
    return Array.from(tagMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [notes]);

  const counts = useMemo(() => {
    return {
      all: notes.length,
      pinned: notes.filter((n) => n.pinned).length,
      recent: notes.filter((n) => isRecentlyUpdated(n.updatedAt)).length,
    };
  }, [notes]);

  // Filter notes based on activeView, selectedTag, and searchQuery
  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return notes.filter((note) => {
      if (activeView === 'pinned' && !note.pinned) return false;
      if (activeView === 'recent' && !isRecentlyUpdated(note.updatedAt)) return false;
      if (selectedTag && !(note.tags || []).includes(selectedTag)) return false;

      if (q) {
        const titleMatch = (note.title || '').toLowerCase().includes(q);
        const contentMatch = (note.content || '').toLowerCase().includes(q);
        const tagMatch = (note.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!titleMatch && !contentMatch && !tagMatch) return false;
      }

      return true;
    });
  }, [notes, activeView, selectedTag, searchQuery]);

  const pinnedNotes = useMemo(
    () => filteredNotes.filter((n) => n.pinned),
    [filteredNotes]
  );

  const unpinnedNotes = useMemo(
    () => filteredNotes.filter((n) => !n.pinned),
    [filteredNotes]
  );

  const recentNotesStrip = useMemo(() => {
    return [...notes]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 3);
  }, [notes]);

  const hasFilters = Boolean(searchQuery.trim() || selectedTag || activeView !== 'all');

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedTag(null);
    setActiveView('all');
  };

  const handleOpenCreateModal = () => {
    setEditingNote(null);
    setIsNoteModalOpen(true);
  };

  const handleOpenEditModal = (note) => {
    setEditingNote(note);
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = async (payload) => {
    if (editingNote) {
      const updated = await updateNote(editingNote._id, payload);
      if (previewNote && previewNote._id === updated._id) {
        setPreviewNote(updated);
      }
    } else {
      await createNote(payload);
    }
  };

  const handleTagClick = (tag) => {
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  const getViewTitle = () => {
    if (selectedTag) return `Notes tagged #${selectedTag}`;
    switch (activeView) {
      case 'pinned':
        return 'Pinned Notes';
      case 'recent':
        return 'Recently Updated Notes';
      case 'tags':
        return 'Browse by Tags';
      default:
        return 'All Notes';
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        allTags={allTags}
        counts={counts}
        onOpenExport={() => setIsExportOpen(true)}
        isSocketConnected={isSocketConnected}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-workspace">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalNotes={notes.length}
          filteredCount={filteredNotes.length}
          onOpenNewNote={handleOpenCreateModal}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="dashboard-content">
          {error && (
            <div className="api-error-banner" role="alert">
              <div className="api-error-text">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={reloadNotes}>
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Top Filter & View Bar */}
          <div className="dashboard-toolbar">
            <div className="view-heading">
              <h2>{getViewTitle()}</h2>
              {hasFilters && (
                <button
                  type="button"
                  className="reset-chip-btn"
                  onClick={handleClearFilters}
                >
                  <X size={13} />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            <div className="quick-filter-tabs">
              <button
                type="button"
                className={`filter-tab ${activeView === 'all' && !selectedTag ? 'active' : ''}`}
                onClick={handleClearFilters}
              >
                All ({counts.all})
              </button>
              <button
                type="button"
                className={`filter-tab ${activeView === 'pinned' ? 'active' : ''}`}
                onClick={() => {
                  setActiveView('pinned');
                  setSelectedTag(null);
                }}
              >
                Pinned ({counts.pinned})
              </button>
              <button
                type="button"
                className={`filter-tab ${activeView === 'recent' ? 'active' : ''}`}
                onClick={() => {
                  setActiveView('recent');
                  setSelectedTag(null);
                }}
              >
                Recently Updated ({counts.recent})
              </button>
            </div>
          </div>

          {/* Tag Filter Strip */}
          {allTags.length > 0 && (
            <div className="tag-filter-strip" aria-label="Filter by tag">
              {allTags.slice(0, 12).map(({ name, count }) => (
                <button
                  key={name}
                  type="button"
                  className={`tag-filter-pill ${selectedTag === name ? 'active' : ''}`}
                  onClick={() => handleTagClick(name)}
                >
                  #{name} <span>{count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Recently Updated Highlight Strip (shown on All Notes when no search/tag active) */}
          {!loading &&
            activeView === 'all' &&
            !selectedTag &&
            !searchQuery.trim() &&
            recentNotesStrip.length > 0 && (
              <section className="recent-strip-section" aria-label="Recently updated notes">
                <div className="section-label-row">
                  <Clock size={15} />
                  <span>Recently Updated</span>
                </div>
                <div className="recent-strip-grid">
                  {recentNotesStrip.map((note) => (
                    <button
                      key={note._id}
                      type="button"
                      className="recent-mini-card"
                      style={{ backgroundColor: note.colour || '#FFFFFF' }}
                      onClick={() => setPreviewNote(note)}
                    >
                      <div className="recent-mini-top">
                        <span className="recent-mini-title">{note.title}</span>
                        {note.pinned && <Pin size={13} className="mini-pin-icon" />}
                      </div>
                      <span className="recent-mini-meta">
                        <Sparkles size={11} /> Click to preview
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

          {/* Main Notes Content */}
          {loading ? (
            <LoadingState />
          ) : filteredNotes.length === 0 ? (
            <EmptyState
              hasFilters={hasFilters}
              onClearFilters={handleClearFilters}
              onCreateNote={handleOpenCreateModal}
            />
          ) : (
            <div className="notes-sections">
              {pinnedNotes.length > 0 && (
                <section className="notes-section">
                  <div className="section-label-row">
                    <Pin size={15} />
                    <span>Pinned Notes ({pinnedNotes.length})</span>
                  </div>
                  <div className="notes-grid">
                    {pinnedNotes.map((note) => (
                      <NoteCard
                        key={note._id}
                        note={note}
                        onEdit={handleOpenEditModal}
                        onDelete={setDeletingNote}
                        onTogglePin={togglePinNote}
                        onPreview={setPreviewNote}
                        onTagClick={handleTagClick}
                      />
                    ))}
                  </div>
                </section>
              )}

              {unpinnedNotes.length > 0 && (
                <section className="notes-section">
                  {pinnedNotes.length > 0 && (
                    <div className="section-label-row">
                      <span>Other Notes ({unpinnedNotes.length})</span>
                    </div>
                  )}
                  <div className="notes-grid">
                    {unpinnedNotes.map((note) => (
                      <NoteCard
                        key={note._id}
                        note={note}
                        onEdit={handleOpenEditModal}
                        onDelete={setDeletingNote}
                        onTogglePin={togglePinNote}
                        onPreview={setPreviewNote}
                        onTagClick={handleTagClick}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit Note Modal */}
      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => {
          setIsNoteModalOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
        editingNote={editingNote}
      />

      {/* Full Markdown Preview Modal */}
      <NotePreviewModal
        note={previewNote}
        onClose={() => setPreviewNote(null)}
        onEdit={handleOpenEditModal}
        onTogglePin={async (note) => {
          const updated = await togglePinNote(note);
          setPreviewNote(updated);
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        note={deletingNote}
        onClose={() => setDeletingNote(null)}
        onConfirm={deleteNote}
      />

      {/* Export Notes Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        allNotes={notes}
        filteredNotes={filteredNotes}
      />

      <ToastContainer
        position="bottom-right"
        autoClose={2800}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </div>
  );
}

export default App;
