import { Ledger, LedgerEntry } from '../components/Ledger/Ledger'
import { CERTIFICATIONS, EDUCATION } from '../data/education'

const GROUPS = [
  { id: 'study', title: 'Study and training', entries: EDUCATION },
  { id: 'certificates', title: 'Certificates', entries: CERTIFICATIONS },
]

function Education() {
  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Education</h1>
        <p className="lede">
          I’m studying Software Development with a placement year at the University of
          Staffordshire, after an intensive full-stack bootcamp at Northcoders. I’m looking for
          that placement to start in 2027.
        </p>
      </header>

      {GROUPS.map((group) => (
        <section key={group.id} className="sheet" aria-labelledby={group.id}>
          <h2 id={group.id} className="sheet__label">{group.title}</h2>
          <div className="sheet__body">
            <Ledger>
              {group.entries.map((entry) => (
                <LedgerEntry
                  key={entry.id}
                  period={entry.period}
                  title={entry.qualification}
                  subtitle={entry.institution}
                  meta={[entry.status]}
                >
                  <p>{entry.description}</p>
                  <p className="ledger__topics">Topics: {entry.topics.join(', ')}</p>
                </LedgerEntry>
              ))}
            </Ledger>
          </div>
        </section>
      ))}
    </div>
  )
}

export default Education
