import { useEffect, useRef, useState } from 'react'
import ExternalLink from '../components/ExternalLink'
import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '../data/profile'
import './Contact.css'

const FORM_NAME = 'contact'

const ERRORS = {
  name: 'Please enter your name.',
  message: 'Please write at least 10 characters.',
}

function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [botField, setBotField] = useState('')
  const [errors, setErrors] = useState({})
  const [sendStatus, setSendStatus] = useState('idle')
  const [copyStatus, setCopyStatus] = useState('')

  const nameInputRef = useRef(null)
  const messageInputRef = useRef(null)
  const sentRef = useRef(null)

  useEffect(() => {
    if (sendStatus === 'sent') sentRef.current?.focus()
  }, [sendStatus])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopyStatus('Email address copied.')
    } catch {
      setCopyStatus('Copying isn’t available here. Select the address above to copy it.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sendStatus === 'sending') return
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

    setSendStatus('sending')
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          'form-name': FORM_NAME,
          'bot-field': botField,
          name: cleanName,
          email: email.trim(),
          message: cleanMessage,
        }).toString(),
      })
      setSendStatus(response.ok ? 'sent' : 'failed')
    } catch {
      setSendStatus('failed')
    }
  }

  const startNewMessage = () => {
    setMessage('')
    setSendStatus('idle')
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
          {sendStatus === 'sent' ? (
            <div className="contact-sent" ref={sentRef} tabIndex={-1}>
              <h3 className="heading">Message sent</h3>
              <p>Thanks, {name.trim()}. I’ll reply to {email.trim()}.</p>
              <button type="button" className="button button--quiet" onClick={startNewMessage}>
                Write another message
              </button>
            </div>
          ) : (
            <>
              <p className="contact-form__note">
                Your message comes straight to my inbox, and I’ll reply to the email address you give.
                The form is handled by Netlify, which hosts this site.
              </p>

              <form className="contact-form" name={FORM_NAME} onSubmit={handleSubmit}>
                <p hidden>
                  <label>
                    Leave this field empty
                    <input
                      name="bot-field"
                      tabIndex={-1}
                      autoComplete="off"
                      value={botField}
                      onChange={(e) => setBotField(e.target.value)}
                    />
                  </label>
                </p>

                <div className="field">
                  <label htmlFor="contact-name" className="field__label">Name</label>
                  <input
                    id="contact-name"
                    name="name"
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
                    name="email"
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
                    name="message"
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

                <button
                  type="submit"
                  className="button"
                  aria-disabled={sendStatus === 'sending' ? true : undefined}
                >
                  {sendStatus === 'sending' ? 'Sending…' : 'Send message'}
                </button>

                {sendStatus === 'failed' && (
                  <p className="field__error" role="alert">
                    Your message wasn’t sent. Please try again, or email me directly
                    at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                  </p>
                )}
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default Contact
