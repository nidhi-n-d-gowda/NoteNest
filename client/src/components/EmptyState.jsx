import { FileSearch, NotebookPen, Plus, RotateCcw } from 'lucide-react';

const EmptyState = ({ hasFilters, onClearFilters, onCreateNote }) => {
  if (hasFilters) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <FileSearch size={36} />
        </div>
        <h3>No matching notes found</h3>
        <p>
          Try adjusting your search keywords, clearing the active tag filter, or switching views.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
          <RotateCcw size={16} />
          <span>Reset Filters</span>
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <NotebookPen size={36} />
      </div>
      <h3>Your NoteNest is empty</h3>
      <p>
        Capture your first idea, daily routine, or study notes with full Markdown formatting and
        live cross-tab sync.
      </p>
      <button type="button" className="btn btn-primary" onClick={onCreateNote}>
        <Plus size={18} />
        <span>Create Your First Note</span>
      </button>
    </div>
  );
};

export default EmptyState;
