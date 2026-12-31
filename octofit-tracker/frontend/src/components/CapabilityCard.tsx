import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  dataKey: string;
  emptyText: string;
  renderItem: (item: T) => ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  path,
  dataKey,
  emptyText,
  renderItem,
}: Props<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setItems(null);
    setError('');

    getJson<Record<string, T[]>>(path)
      .then((data) => {
        const result = data?.[dataKey];
        if (!Array.isArray(result)) {
          throw new Error(`Invalid response received for ${title.toLowerCase()}`);
        }
        if (active) setItems(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
        }
      });

    return () => {
      active = false;
    };
  }, [path, dataKey, title]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error ? <p className="alert alert-danger" role="alert">Unable to load {title.toLowerCase()}: {error}</p> : null}
        {!error && items === null ? <p role="status">Loading {title.toLowerCase()}...</p> : null}
        {!error && items !== null && items.length === 0 ? <p role="status">No {emptyText}</p> : null}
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
