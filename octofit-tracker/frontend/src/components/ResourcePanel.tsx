import type { ReactNode } from 'react';

type Props = {
  title: string;
  loading: boolean;
  error?: string;
  empty: boolean;
  emptyMessage: string;
  children: ReactNode;
};

export function ResourcePanel({ title, loading, error, empty, emptyMessage, children }: Props) {
  return (
    <section className="card" aria-label={title}>
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        {loading ? <p role="status">Loading {title.toLowerCase()}...</p> : null}
        {!loading && error ? <p role="alert">Unable to load {title.toLowerCase()}: {error}</p> : null}
        {!loading && !error && empty ? <p>{emptyMessage}</p> : null}
        {!loading && !error && !empty ? children : null}
      </div>
    </section>
  );
}
