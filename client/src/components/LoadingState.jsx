const LoadingState = () => {
  return (
    <div className="notes-grid" aria-busy="true" aria-label="Loading notes">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-text" />
          <div className="skeleton-line skeleton-text short" />
          <div className="skeleton-tags">
            <span className="skeleton-pill" />
            <span className="skeleton-pill" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingState;
