import './SystemSketch.css'

// A small architecture drawing built from the project's real structure:
// client → API → data stores or external services. The caption carries the
// same information in words, so the drawing itself is hidden from screen readers.
export default function SystemSketch({ system, compact = false }) {
  const { client, api, stores, caption } = system

  return (
    <figure className={`sketch${compact ? ' sketch--compact' : ''}`}>
      <div className="sketch__diagram" aria-hidden="true">
        <div className="sketch__node sketch__node--client">{client}</div>
        <span className="sketch__wire" />
        <div className="sketch__node sketch__node--api">{api}</div>
        <span className="sketch__wire" />
        <div className="sketch__stores">
          {stores.map((store) => (
            <div key={store} className="sketch__node sketch__node--store">{store}</div>
          ))}
        </div>
      </div>
      <figcaption className="sketch__caption">{caption}</figcaption>
    </figure>
  )
}
