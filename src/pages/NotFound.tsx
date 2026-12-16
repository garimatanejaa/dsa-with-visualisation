import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="page center">
      <div className="eyebrow">404</div>
      <h1>That page isn’t here.</h1>
      <p className="lede">
        <Link to="/">Back to the roadmap</Link>
      </p>
    </div>
  );
}
