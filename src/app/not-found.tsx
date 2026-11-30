import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <span className="not-found-page__mark" aria-hidden="true">✳</span>
      <p className="eyebrow eyebrow--muted">FLEURÉ · ATELIER FLORAL</p>
      <h1>Кажется, этот<br /><em>цветок потерялся.</em></h1>
      <p>Такой страницы нет в нашей коллекции. Вернитесь к букетам — там обязательно найдётся что-то красивое.</p>
      <Link href="/" className="pill-button pill-button--dark">На главную <span aria-hidden="true">↗</span></Link>
    </main>
  );
}
