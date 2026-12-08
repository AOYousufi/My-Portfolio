import './Ledger.css'

// A dated list used for experience and education: dates in a left column,
// details on the right. Entries are passed in newest first.
export function Ledger({ children }) {
  return <ol className="ledger">{children}</ol>
}

export function LedgerEntry({ period, title, subtitle, meta, children }) {
  return (
    <li className="ledger__entry">
      <p className="ledger__period">{period}</p>
      <div className="ledger__body">
        <h3 className="subheading">{title}</h3>
        {subtitle && <p className="ledger__subtitle">{subtitle}</p>}
        {meta?.length > 0 && (
          <ul className="ledger__meta">
            {meta.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
        {children}
      </div>
    </li>
  )
}
