import React from 'react'

// Temporary welcome for people I meet at Dragonsteel Nexus 2026 (Dec 3–5, Salt Lake City).
// It hides itself after SHOW_UNTIL. To take it down sooner, delete this file and its
// <NexusWelcome /> line in App.jsx.
const SHOW_UNTIL = new Date('2026-12-08T00:00:00-07:00')

const SOCIALS = [
  { label: 'LinkedIn', value: 'Collin Ballou', href: 'https://www.linkedin.com/in/collin-ballou-67749539/' },
  { label: 'GitHub', value: '@BlueEagle', href: 'https://github.com/BlueEagle' },
  { label: 'Email', value: 'me@balloucollin.dev', href: 'mailto:me@balloucollin.dev' }
]

const NexusWelcome = () => {
  if (new Date() >= SHOW_UNTIL) return null
  return (
    <section className="nexus" aria-labelledby="nexus-title">
      <div className="nexus-inner">
        <p className="nexus-eyebrow">Met me at Dragonsteel Nexus?</p>
        <h2 id="nexus-title" className="nexus-title">Hi, I'm Collin. Great to meet you!</h2>

        <a href="/cosmere/" className="nexus-tool">
          <img src="/cosmere/og.png" alt="" className="nexus-tool-img" width="1200" height="630" />
          <span className="nexus-tool-copy">
            <span className="nexus-tool-kicker">Free tool</span>
            <span className="nexus-tool-name">Cosmere Reading Chart</span>
            <span className="nexus-tool-desc">Every Cosmere book in reading order. Check off what you've read and share your progress. No sign-up; it saves in your browser.</span>
            <span className="nexus-tool-cta">Start tracking →</span>
          </span>
        </a>

        <div className="nexus-socials">
          <p className="nexus-label">Let's keep in touch</p>
          <div className="nexus-social-row">
            {SOCIALS.map(s => (
              <a key={s.label} href={s.href} className="nexus-social">
                <span className="contact-label">{s.label}</span>
                <span className="contact-value">{s.value}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default NexusWelcome
