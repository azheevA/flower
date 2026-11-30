export default function ProductLoading() {
  return (
    <main className="product-loading" aria-busy="true" aria-label="Загружается букет">
      <div className="storefront-loading__top" />
      <div className="product-loading__header"><span /><span /><span /></div>
      <div className="product-loading__breadcrumb"><i /><i /><i /></div>
      <section className="product-loading__layout">
        <div><div className="skeleton-block product-loading__image" /><div className="product-loading__thumbs"><i /><i /><i /></div></div>
        <div className="product-loading__details"><i /><b /><b /><span /><span /><div className="product-loading__options"><i /><i /><i /></div><div className="skeleton-block product-loading__button" /></div>
      </section>
      <span className="visually-hidden" role="status">Загружаем страницу букета…</span>
    </main>
  );
}
