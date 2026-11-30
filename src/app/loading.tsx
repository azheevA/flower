export default function Loading() {
  return (
    <main className="storefront-loading" aria-busy="true" aria-label="Загружается магазин Fleuré">
      <div className="storefront-loading__top" />
      <div className="storefront-loading__header"><span /><span /><span /><span /></div>
      <section className="storefront-loading__hero">
        <div className="storefront-loading__copy"><i /><b /><b /><b /><span /></div>
        <div className="skeleton-block storefront-loading__hero-image" />
      </section>
      <section className="storefront-loading__catalog">
        <div className="storefront-loading__heading"><span /><b /><i /></div>
        <div className="storefront-loading__grid">
          {Array.from({ length: 4 }, (_, index) => <div className="storefront-loading__card" key={index}><div className="skeleton-block" /><span /><b /><i /></div>)}
        </div>
      </section>
      <span className="visually-hidden" role="status">Загружаем коллекцию Fleuré…</span>
    </main>
  );
}
