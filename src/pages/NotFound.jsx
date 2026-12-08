import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page page-head not-found" aria-labelledby="not-found-heading">
      <p className="muted">Error 404</p>
      <h1 id="not-found-heading" className="title">This page isn't here</h1>
      <p className="lede">
        The link may be out of date, or the address may have a typo. Try the projects or the
        homepage instead.
      </p>
      <div className="button-row not-found__actions">
        <Link className="button" to="/projects">View projects</Link>
        <Link className="button button--quiet" to="/">Back home</Link>
      </div>
    </section>
  )
}
