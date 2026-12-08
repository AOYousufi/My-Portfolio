import { Link } from 'react-router-dom'
import { Ledger, LedgerEntry } from '../components/Ledger/Ledger'
import { EXPERIENCE } from '../data/experience'

const GROUPS = [
  { id: 'software-work', title: 'Software and QA work', kind: 'software' },
  { id: 'other-work', title: 'Other work', kind: 'other' },
]

function WorkExperience() {
  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Experience</h1>
        <p className="lede">
          Work history, newest first. Software and QA roles are listed separately from other jobs.
          Project case studies are on the <Link to="/projects">projects page</Link>.
        </p>
      </header>

      {GROUPS.map((group) => (
        <section key={group.id} className="sheet" aria-labelledby={group.id}>
          <h2 id={group.id} className="sheet__label">{group.title}</h2>
          <div className="sheet__body">
            <Ledger>
              {EXPERIENCE.filter((item) => item.kind === group.kind).map((item) => (
                <LedgerEntry
                  key={item.id}
                  period={item.period}
                  title={item.role}
                  subtitle={item.company}
                  meta={[item.type, item.location]}
                >
                  <ul className="ledger__points">
                    {item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                </LedgerEntry>
              ))}
            </Ledger>
          </div>
        </section>
      ))}
    </div>
  )
}

export default WorkExperience
