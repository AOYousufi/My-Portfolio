import { useId, useState } from 'react'
import ExternalLink from '../ExternalLink'
import { SCENARIOS, SOURCE_TESTS_URL, STEPS, TRACE_ENDPOINT, stepStates } from './traceData'
import './RequestTrace.css'

const STATE_TEXT = {
  pass: 'Passed',
  stop: 'Stopped here',
  handled: 'Sent the error response',
  skip: 'Not reached',
}

function stateLabel(stepId, state) {
  if (stepId === 'errors' && state === 'skip') return 'Not needed'
  return STATE_TEXT[state]
}

export default function RequestTrace() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id)
  const [announcement, setAnnouncement] = useState('')
  const name = useId()

  const scenario = SCENARIOS.find((item) => item.id === scenarioId)
  const states = stepStates(scenario)

  const choose = (next) => {
    setScenarioId(next.id)
    const stopStep = STEPS.find((step) => step.id === next.stopsAt)
    setAnnouncement(stopStep
      ? `${next.label}: stopped at ${stopStep.name}, ${next.response.status}.`
      : `${next.label}: passed every step, ${next.response.status}.`)
  }

  return (
    <div className="trace">
      <p className="trace__endpoint">
        <code>{TRACE_ENDPOINT}</code> in the NC News API
      </p>

      <fieldset className="trace__scenarios">
        <legend className="trace__legend">What the client sends</legend>
        <div className="trace__options">
          {SCENARIOS.map((item) => (
            <label key={item.id} className="trace__option">
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={item.id === scenarioId}
                onChange={() => choose(item)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* The outcome comes first so it sits right under the picker on small
          screens; on wide screens the grid moves it beside the path. */}
      <div className="trace__layout">
        <div className="trace__result">
          <h3 className="trace__result-heading">Request</h3>
          <pre className="trace__http"><code>{[
            `POST ${scenario.request.path}`,
            ...scenario.request.headers,
            '',
            scenario.request.body,
          ].join('\n')}</code></pre>

          <h3 className="trace__result-heading">Response</h3>
          {/* The status line carries pass/stop with the same marker shapes as the steps. */}
          <pre className="trace__http"><code><span className={`trace__status ${scenario.stopsAt ? 'is-stop' : 'is-pass'}`}>
            {`HTTP/1.1 ${scenario.response.status}`}
          </span>{'\n' + [
            ...(scenario.response.extraHeader ? [scenario.response.extraHeader] : []),
            '',
            scenario.response.body,
          ].join('\n')}</code></pre>

          <p className="trace__explanation">{scenario.explanation}</p>

          <h3 className="trace__result-heading">Proved by</h3>
          <ul className="trace__tests">
            {scenario.tests.map((test) => (
              <li key={test.name}>
                <q>{test.name}</q> <span className="muted">in {test.file}</span>
              </li>
            ))}
          </ul>
          <p className="trace__all-tests">
            <ExternalLink href={SOURCE_TESTS_URL}>Browse the test suite on GitHub</ExternalLink>
          </p>
        </div>

        <div className="trace__path">
          <h3 className="trace__result-heading">Path through the API</h3>
          <ol className="trace__steps">
            {STEPS.map((step, index) => {
              const state = states[step.id]
              const next = STEPS[index + 1]
              // Draw the connector to the next step only if the request travelled it.
              const travelled = state === 'pass' && next && states[next.id] !== 'skip'
              return (
                <li
                  key={step.id}
                  className={`trace-step is-${state}${travelled ? ' is-travelled' : ''}`}
                  style={{ '--i': index }}
                >
                  <span className="trace-step__marker" aria-hidden="true" />
                  <div className="trace-step__body">
                    <p className="trace-step__head">
                      <span className="trace-step__name">{step.name}</span>
                      <span className="trace-step__state">{stateLabel(step.id, state)}</span>
                    </p>
                    <p className="trace-step__job">{step.job}</p>
                    <details className="trace-step__code">
                      <summary>
                        Show the code<span className="visually-hidden"> for {step.name}</span>
                      </summary>
                      <pre><code>{step.code}</code></pre>
                      <ExternalLink href={step.url}>{step.file} on GitHub</ExternalLink>
                    </details>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">{announcement}</p>
    </div>
  )
}
