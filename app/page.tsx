import { ApiStatus } from "./api-status";

export default function HomePage() {
  return (
    <main className="home">
      <h1>Think different Academy</h1>
      <svg className="lines" viewBox="0 0 640 120" aria-hidden="true">
        <path className="line" d="M10 20H630" />
        <path className="line line-different" d="M10 44H300L356 100H630" />
        <circle className="stop" cx="120" cy="20" r="7" />
        <circle className="stop" cx="420" cy="20" r="7" />
        <circle className="stop stop-different" cx="200" cy="44" r="7" />
        <circle className="stop stop-different" cx="500" cy="100" r="7" />
      </svg>
      <ApiStatus />
    </main>
  );
}
