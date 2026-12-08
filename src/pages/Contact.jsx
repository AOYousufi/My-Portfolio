import { useRef, useState } from 'react'
import ExternalLink from '../components/ExternalLink'
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '../data/profile'
import './Contact.css'

const ERRORS = {
  name: 'Please enter your name.',
  message: 'Please write at least 10 characters.',
}

function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [copyStatus, setCopyStatus] = useState('')

  const nameInputRef = useRef(null)
  const messageInputRef = useRef(null)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopyStatus('Email address copied.')
    } catch {
      setCopyStatus('Copying isn’t available here. Select the address above to copy it.')
    }
  }

  // Native validation handles empty fields and the email format. These checks
  // catch input that only contains spaces, and keep the error on screen.
  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanMessage = message.trim()

    const nextErrors = {}
    if (!cleanName) nextErrors.name = ERRORS.name
    if (cleanMessage.length < 10) nextErrors.message = ERRORS.message
    setErrors(nextErrors)

    nameInputRef.current?.setCustomValidity(nextErrors.name || '')
    messageInputRef.current?.setCustomValidity(nextErrors.message || '')

    if (nextErrors.name) {
      nameInputRef.current?.focus()
      return
    }
    if (nextErrors.message) {
      messageInputRef.current?.focus()
      return
    }

    const subject = encodeURIComponent(`Portfolio enquiry from ${cleanName}`)
    const body = encodeURIComponent(
      `Hi Ahmad,\n\n${cleanMessage}\n\nBest regards,\n${cleanName}\n${email.trim()}`
    )
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
  }

  const clearError = (field, input) => {
    input.setCustomValidity('')
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Contact</h1>
        <p className="lede">Email is the quickest way to reach me.</p>
      </header>

      <section className="sheet" aria-labelledby="email-heading">
        <h2 id="email-heading" className="sheet__label">Direct email</h2>
        <div className="sheet__body contact-email">
          <a href={`mailto:${EMAIL}`} className="contact-email__address">{EMAIL}</a>
          <div className="contact-email__actions">
            <button type="button" className="button button--quiet" onClick={copyEmail}>
              Copy email address
            </button>
            <p className="contact-email__status" role="status">{copyStatus}</p>
          </div>
          <ul className="text-links">
            <li><ExternalLink href={LINKEDIN_URL}>LinkedIn</ExternalLink></li>
            <li><ExternalLink href={GITHUB_URL}>GitHub</ExternalLink></li>
          </ul>
        </div>
      </section>

      <section className="sheet" aria-labelledby="helps-heading">
        <h2 id="helps-heading" className="sheet__label">Useful to include</h2>
        <div className="sheet__body">
          <ul className="contact-helps">
            <li>The role and the team it sits in</li>
            <li>Start date and length, for a placement</li>
            <li>Location, and whether it’s on-site, hybrid or remote</li>
            <li>How to apply, or what the next step is</li>
          </ul>
        </div>
      </section>

      <section className="sheet" aria-labelledby="form-heading">
        <h2 id="form-heading" className="sheet__label">Write a message</h2>
        <div className="sheet__body">
          <p className="contact-form__note">
            This form doesn’t send anything by itself. It opens your email application with your
            message filled in; press Send there to deliver your message.
          </p>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="contact-name" className="field__label">Name</label>
              <input
                id="contact-name"
                ref={nameInputRef}
                type="text"
                autoComplete="name"
                maxLength={100}
                className="field__input"
                value={name}
                onChange={(e) => {
                  clearError('name', e.currentTarget)
                  setName(e.target.value)
                }}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                required
              />
              {errors.name && <p id="contact-name-error" className="field__error">{errors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="contact-email" className="field__label">Email</label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                className="field__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="contact-message" className="field__label">Message</label>
              <p id="contact-message-hint" className="field__hint">At least 10 characters.</p>
              <textarea
                id="contact-message"
                ref={messageInputRef}
                className="field__input field__input--area"
                rows={6}
                minLength={10}
                maxLength={3000}
                value={message}
                onChange={(e) => {
                  clearError('message', e.currentTarget)
                  setMessage(e.target.value)
                }}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? 'contact-message-hint contact-message-error' : 'contact-message-hint'}
                required
              />
              {errors.message && <p id="contact-message-error" className="field__error">{errors.message}</p>}
            </div>

            <button type="submit" className="button">Draft email in my email app</button>
          </form>
        </div>
      </section>
    </div>
  )
}

export default Contact
