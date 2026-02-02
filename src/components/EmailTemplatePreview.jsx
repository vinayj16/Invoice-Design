/**
 * Email template preview – matches Gmail’s in-app design:
 * White message area, Gmail-like typography (#3c4043), link blue (#1a73e8),
 * subtle padding and spacing as in Gmail.
 */
export default function EmailTemplatePreview({ settings, mail }) {
  const business = settings?.business || {}
  const logoUrl = business.logo || business.logoUrl || ''
  const companyName = business.businessName || business.legalName || 'Ultrakey IT Solutions Private Limited'

  const greeting = (mail?.greeting || 'Hi {{client_name}},').replace('{{client_name}}', 'Rajesh')
  const message = (mail?.message || 'You have a new invoice available ( {{invoice_number}} ) which can be viewed at').replace('{{invoice_number}}', 'RT_INV-0067')
  const viewLink = mail?.viewLinkPlaceholder || 'https://www.example.com/invoice/RT_INV-0067'
  const buttonText = mail?.buttonText || 'View this invoice online'
  const footerText = (mail?.footer || 'Copyright {{year}}. {{company}}')
    .replace('{{year}}', new Date().getFullYear().toString())
    .replace('{{company}}', companyName)

  // Gmail-style colors and spacing
  const styles = {
    wrapper: { backgroundColor: '#f6f8fc', padding: 20, fontFamily: '"Roboto", Arial, sans-serif' },
    card: { maxWidth: 560, margin: '0 auto', backgroundColor: '#ffffff', padding: '24px 32px', boxShadow: '0 1px 2px rgba(60,64,67,0.1)' },
    bodyText: { margin: '0 0 14px', fontSize: 14, color: '#3c4043', lineHeight: 1.6 },
    link: { fontSize: 14, color: '#1a73e8', textDecoration: 'underline', wordBreak: 'break-all' },
    button: { display: 'inline-block', padding: '10px 24px', backgroundColor: '#1a73e8', color: '#ffffff', fontSize: 14, fontWeight: 500, textDecoration: 'none', borderRadius: 4 },
    footer: { margin: 0, paddingTop: 20, borderTop: '1px solid #e8eaed', fontSize: 12, color: '#5f6368', lineHeight: 1.5 },
    highlight: { color: '#c5221f', fontWeight: 600 },
  }

  return (
    <div className="rounded-lg overflow-hidden border border-slate-200" style={{ maxWidth: 620 }}>
      <p className="text-xs text-slate-500 mb-2">Preview — as in Gmail (Roboto, #3c4043 text, #1a73e8 links)</p>
      <div style={styles.wrapper}>
        <div style={styles.card}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            {logoUrl ? (
              <img src={logoUrl} alt={companyName} style={{ maxHeight: 48, objectFit: 'contain' }} />
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#3c4043', fontWeight: 600, fontSize: 16 }}>
                <span style={{ width: 40, height: 40, borderRadius: '50%', background: '#e8f0fe', color: '#1a73e8', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>U</span>
                {companyName}
              </span>
            )}
          </div>

          {/* Greeting */}
          <p style={styles.bodyText}>{greeting}</p>

          {/* Message with highlighted "new invoice" */}
          <p style={styles.bodyText}>
            {message.split('new invoice').length > 1 ? (
              <>
                {message.split('new invoice')[0]}
                <span style={styles.highlight}>new invoice</span>
                {message.split('new invoice').slice(1).join('new invoice')}
              </>
            ) : (
              message
            )}
          </p>

          {/* Link – Gmail blue */}
          <p style={{ margin: '0 0 20px' }}>
            <a href="#" onClick={(e) => e.preventDefault()} style={styles.link}>
              {viewLink}
            </a>
          </p>

          {/* CTA Button – Gmail primary blue */}
          <p style={{ margin: '0 0 28px' }}>
            <span style={styles.button}>
              {buttonText.includes('invoice') ? (
                <>
                  {buttonText.split('invoice')[0]}
                  <span style={{ color: '#fef08a' }}>invoice</span>
                  {buttonText.split('invoice').slice(1).join('invoice')}
                </>
              ) : (
                buttonText
              )}
            </span>
          </p>

          {/* Footer – Gmail grey */}
          <p style={styles.footer}>{footerText}</p>
        </div>
      </div>
    </div>
  )
}
