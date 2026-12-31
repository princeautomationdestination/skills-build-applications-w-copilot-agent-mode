import type { ReactNode } from 'react';

type Props<T> = {
  title: string;
  description: string;
  emptyMessage: string;
  items: T[] | null;
  error: string;
  renderItem: (item: T) => ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  emptyMessage,
  items,
  error,
  renderItem,
}: Props<T>) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error ? <p className="alert alert-danger" role="alert">Unable to load {title.toLowerCase()}: {error}</p> : null}
        {!error && items === null ? <p role="status">Loading {title.toLowerCase()}...</p> : null}
        {!error && items !== null && items.length === 0 ? <p role="status">{emptyMessage}</p> : null}
        {!error && items !== null && items.length > 0 ? (
          <>
            <p role="status">Loaded {items.length} {title.toLowerCase()}.</p>
            <ul className="list-group list-group-flush">
              {items.map((item, index) => <li className="list-group-item" key={index}>{renderItem(item)}</li>)}
            </ul>
          </>
        ) : null}
      </div>
    </section>
  );
}
