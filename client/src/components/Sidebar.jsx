import {
  FileText,
  Pin,
  Tag,
  Clock,
  Download,
  X,
  Wifi,
  WifiOff,
  NotebookPen,
} from 'lucide-react';

const Sidebar = ({
  activeView,
  onSelectView,
  selectedTag,
  onSelectTag,
  allTags,
  counts,
  onOpenExport,
  isSocketConnected,
  isOpen,
  onClose,
}) => {
  const navItems = [
    { id: 'all', label: 'All Notes', icon: FileText, count: counts.all },
    { id: 'pinned', label: 'Pinned Notes', icon: Pin, count: counts.pinned },
    { id: 'recent', label: 'Recently Updated', icon: Clock, count: counts.recent },
  ];

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onSelectTag(null);
    onClose();
  };

  const handleTagClick = (tag) => {
    onSelectView('tags');
    onSelectTag(selectedTag === tag ? null : tag);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <NotebookPen size={22} />
            </div>
            <div>
              <h1 className="brand-name">NoteNest</h1>
              <span className="brand-tagline">Smart Notes</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-section-label">Workspace</p>
          <ul className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id && !selectedTag;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <span className="nav-item-left">
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </span>
                    <span className="nav-badge">{item.count}</span>
                  </button>
                </li>
              );
            })}

            <li>
              <button
                type="button"
                className={`nav-item ${activeView === 'tags' ? 'active' : ''}`}
                onClick={() => {
                  onSelectView('tags');
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Tag size={18} />
                  <span>Tags</span>
                </span>
                <span className="nav-badge">{allTags.length}</span>
              </button>
            </li>

            <li>
              <button
                type="button"
                className="nav-item"
                onClick={() => {
                  onOpenExport();
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Download size={18} />
                  <span>Export Notes</span>
                </span>
              </button>
            </li>
          </ul>

          <div className="sidebar-tags-section">
            <div className="sidebar-tags-header">
              <p className="sidebar-section-label">Tag Filters</p>
              {selectedTag && (
                <button
                  type="button"
                  className="clear-tag-link"
                  onClick={() => onSelectTag(null)}
                >
                  Clear
                </button>
              )}
            </div>

            {allTags.length === 0 ? (
              <p className="sidebar-empty-tags">No tags created yet</p>
            ) : (
              <div className="sidebar-tag-pills">
                {allTags.map(({ name, count }) => (
                  <button
                    key={name}
                    type="button"
                    className={`sidebar-tag-pill ${selectedTag === name ? 'active' : ''}`}
                    onClick={() => handleTagClick(name)}
                  >
                    <span>#{name}</span>
                    <span className="tag-pill-count">{count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className={`sync-status ${isSocketConnected ? 'connected' : 'disconnected'}`}>
            {isSocketConnected ? <Wifi size={15} /> : <WifiOff size={15} />}
            <span>{isSocketConnected ? 'Live Sync Active' : 'Connecting Sync...'}</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
