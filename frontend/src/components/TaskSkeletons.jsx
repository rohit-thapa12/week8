// Same card, same spacing, so nothing jumps when the real tasks arrive.
export function TaskSkeletons() {
  return (
    <div role="status">
      <span className="sr-only">Loading your tasks</span>
      <div className="task-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="card skeleton" key={index}>
            <div className="card-top"><i className="bone tile" /><i className="bone circle" /></div>
            <i className="bone title" />
            <i className="bone line" />
            <i className="bone line short" />
          </div>
        ))}
      </div>
    </div>
  );
}
