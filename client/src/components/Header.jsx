import { Search, Plus, Menu, X, StickyNote } from 'lucide-react';

const Header = ({
  searchQuery,
  onSearchChange,
  totalNotes,
  filteredCount,
  onOpenNewNote,
  onOpenSidebar,
}) => {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search notes by title, content, or tags..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search notes"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="header-right">
        <div className="notes-counter" title="Total notes in workspace">
          <StickyNote size={16} />
          <span>
            {filteredCount !== totalNotes
              ? `${filteredCount} of ${totalNotes} notes`
              : `${totalNotes} ${totalNotes === 1 ? 'Note' : 'Notes'}`}
          </span>
        </div>

        <button type="button" className="btn btn-primary add-note-btn" onClick={onOpenNewNote}>
          <Plus size={18} />
          <span>Add New Note</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
