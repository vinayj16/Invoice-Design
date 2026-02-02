/**
 * Generates HTML for invoice notification emails matching Gmail’s in-app design.
 * Uses Gmail-like colors (#3c4043 text, #1a73e8 links, #f6f8fc background) and inline styles.
 */
export function buildInvoiceEmailHtml({ companyName, logoUrl, clientName, invoiceNumber, viewLink, buttonText, footerText }) {
  const greeting = `Hi ${clientName},`
  const viewLinkDisplay = viewLink || '#'

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice Notification</title>
</head>
<body style="margin:0; padding:0; background-color:#f6f8fc; font-family: Roboto, Arial, Helvetica, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f8fc; padding: 20px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:#ffffff; box-shadow: 0 1px 2px rgba(60,64,67,0.1);">
          <tr>
            <td style="padding: 24px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding-bottom: 24px;">
                    ${logoUrl
                      ? `<img src="${logoUrl}" alt="${companyName}" width="120" height="48" style="display:block; max-height:48px; object-fit:contain;" />`
                      : `<span style="display:inline-block; width:40px; height:40px; line-height:40px; text-align:center; background-color:#e8f0fe; color:#1a73e8; border-radius:50%; font-weight:bold; font-size:16px;">U</span>
                         <span style="margin-left:8px; font-weight:600; font-size:16px; color:#3c4043;">${companyName}</span>`
                    }
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 14px; font-size:14px; color:#3c4043; line-height:1.6;">${greeting}</p>
              <p style="margin:0 0 14px; font-size:14px; color:#3c4043; line-height:1.6;">
                You have a <strong style="color:#c5221f;">new invoice</strong> available ( ${invoiceNumber} ) which can be viewed at
              </p>
              <p style="margin:0 0 20px;">
                <a href="${viewLink}" style="font-size:14px; color:#1a73e8; text-decoration:underline; word-break:break-all;">${viewLinkDisplay}</a>
              </p>
              <p style="margin:0 0 28px;">
                <a href="${viewLink}" style="display:inline-block; padding:10px 24px; background-color:#1a73e8; color:#ffffff; font-size:14px; font-weight:500; text-decoration:none; border-radius:4px;">
                  View this <span style="color:#fef08a;">invoice</span> online
                </a>
              </p>
              <p style="margin:0; padding-top:20px; border-top:1px solid #e8eaed; font-size:12px; color:#5f6368; line-height:1.5;">
                ${footerText}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`.trim()
}
