import { createContext, useContext, useState, useEffect } from 'react'

const STORAGE_KEYS = {
  settings: 'ultrakey_settings',
  clients: 'ultrakey_clients',
  invoices: 'ultrakey_invoices',
  quotes: 'ultrakey_quotes',
  payments: 'ultrakey_payments',
}

const defaultSettings = {
  general: {
    companyName: '',
    yearStart: '01 Apr',
    yearEnd: '31 Mar',
    preDefinedLineItemsText: '',
    preDefinedLineItems: [],
  },
  business: {
    legalName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    phone: '',
    email: '',
    website: '',
    taxId: '',
    logo: '',
  },
  quotation: {
    prefix: 'QUO',
    suffix: '',
    autoIncrement: true,
    nextNumber: 1,
    validityDays: 30,
    hideAdjust: false,
    terms: '',
    footer: '',
    adminNotices: { viewed: false, accepted: false },
    customCss: '',
    acceptQuoteButton: true,
    acceptedQuoteAction: 'convert',
    acceptQuoteText: '',
    acceptedQuoteMessage: '',
    declineReasonRequired: false,
    declinedQuoteMessage: '',
  },
  invoices: {
    prefix: 'INV',
    suffix: '',
    autoIncrement: true,
    nextNumber: 1,
    dueDays: 15,
    hideAdjust: false,
    terms: '',
    footer: '',
    template: 'default',
    paymentTerms: '',
    paymentMethods: '',
    bankDetails: '',
    footerText: '',
    adminNotices: { viewed: false, paid: false },
    customCss: '',
  },
  mail: {
    subjectInvoice: '',
    subjectQuotation: '',
    body: '',
    greeting: '',
    message: '',
    viewLinkPlaceholder: '',
    buttonText: '',
    footer: '',
  },
  payments: {
    currencySymbol: '₹',
    currencyPosition: 'left',
    thousandSeparator: '.',
    decimalSeparator: '.',
    numberDecimals: 2,
    paymentPage: '',
    paymentPageFooter: '',
    bank: '',
    genericPayment: '',
    paypalGateway: '',
  },
  tax: {
    enabled: true,
    label: 'GST',
    rate: 18,
    inclusive: false,
  },
  emails: {
    enabled: true,
    fromName: '',
    fromEmail: '',
    replyTo: '',
    bccClient: true,

    quoteEnabled: true,
    quoteSubject: '',
    quoteBody: '',
    quoteButton: '',

    invoiceEnabled: true,
    invoiceSubject: '',
    invoiceBody: '',
    invoiceButton: '',

    paymentEnabled: true,
    paymentSubject: '',
    paymentBody: '',

    reminderEnabled: true,
    reminderDays: ['7', '1'],
    reminderSubject: '',
    reminderBody: '',
  },
}

function load(key, fallback) {
  try {
    const s = localStorage.getItem(key)
    if (!s) return fallback
    const parsed = JSON.parse(s)
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback
    }
    return { ...fallback, ...parsed }
  } catch {
    return fallback
  }
}

function save(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (e) {
    console.warn('Save failed', e)
  }
}

const AppContext = createContext(null)

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export const AppProvider = ({ children }) => {
  const [settings, setSettingsState] = useState(() => load(STORAGE_KEYS.settings, defaultSettings))
  const [clients, setClients] = useState(() => {
    const data = load(STORAGE_KEYS.clients, [])
    return Array.isArray(data) ? data : []
  })
  const [invoices, setInvoicesState] = useState(() => {
    const data = load(STORAGE_KEYS.invoices, [])
    return Array.isArray(data) ? data : []
  })
  const [quotes, setQuotesState] = useState(() => {
    const data = load(STORAGE_KEYS.quotes, [])
    return Array.isArray(data) ? data : []
  })
  const [payments, setPayments] = useState(() => {
    const data = load(STORAGE_KEYS.payments, [])
    return Array.isArray(data) ? data : []
  })
  const [lang, setLang] = useState('en')

  useEffect(() => {
    save(STORAGE_KEYS.settings, settings)
  }, [settings])

  useEffect(() => {
    save(STORAGE_KEYS.clients, clients)
  }, [clients])

  useEffect(() => {
    save(STORAGE_KEYS.invoices, invoices)
  }, [invoices])

  useEffect(() => {
    save(STORAGE_KEYS.quotes, quotes)
  }, [quotes])

  useEffect(() => {
    save(STORAGE_KEYS.payments, payments)
  }, [payments])

  const setSettings = (section, data) => {
    setSettingsState((prev) => ({ ...prev, [section]: { ...prev[section], ...data } }))
  }

  const addClient = (client) => {
    const id = String(Date.now())
    setClients((prev) => [...prev, { ...client, id }])
    return id
  }

  const updateClient = (id, data) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }

  const getNextInvoiceNumber = () => {
    const inv = settings.invoices || {}
    const prefix = inv.prefix || 'INV'
    const suffix = inv.suffix || ''
    const next = inv.nextNumber ?? 1
    if (inv.autoIncrement !== false) {
      setSettings('invoices', { nextNumber: next + 1 })
    }
    return `${prefix}${String(next).padStart(4, '0')}${suffix}`
  }

  const addInvoice = (invoice) => {
    const number = getNextInvoiceNumber()
    const id = String(Date.now())
    const inv = { ...invoice, id, number, createdAt: new Date().toISOString(), status: 'unpaid' }
    setInvoicesState((prev) => [...prev, inv])
    return id
  }

  const updateInvoice = (id, data) => {
    setInvoicesState((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)))
  }

  const getNextQuoteNumber = () => {
    const quo = settings.quotation || {}
    const prefix = quo.prefix || 'QUO'
    const suffix = quo.suffix || ''
    const next = quo.nextNumber ?? 1
    if (quo.autoIncrement !== false) {
      setSettings('quotation', { nextNumber: next + 1 })
    }
    return `${prefix}${String(next).padStart(4, '0')}${suffix}`
  }

  const addQuote = (quote) => {
    const number = getNextQuoteNumber()
    const id = String(Date.now())
    const q = { ...quote, id, number, createdAt: new Date().toISOString() }
    setQuotesState((prev) => [...prev, q])
    return id
  }

  const addPayment = (payment) => {
    const id = String(Date.now())
    const dateVal = payment.date instanceof Date ? payment.date.toISOString().split('T')[0] : (payment.date || new Date().toISOString().split('T')[0])
    const p = { ...payment, id, date: dateVal, createdAt: new Date().toISOString() }
    setPayments((prev) => [...prev, p])
    const inv = invoices.find((i) => i.id === payment.invoiceId)
    if (inv && parseFloat(payment.amount) >= (inv.total || 0)) {
      setInvoicesState((prev) => prev.map((i) => (i.id === payment.invoiceId ? { ...i, status: 'paid' } : i)))
    }
    return id
  }

  const exportData = () => {
    return Promise.resolve({
      settings,
      clients,
      invoices,
      quotes,
      payments,
      exportedAt: new Date().toISOString(),
    })
  }

  const importData = (data) => {
    if (data.settings && typeof data.settings === 'object') {
      setSettingsState((prev) => ({ ...prev, ...data.settings }))
    }
    if (Array.isArray(data.clients)) setClients(data.clients)
    if (Array.isArray(data.invoices)) setInvoicesState(data.invoices)
    if (Array.isArray(data.quotes)) setQuotesState(data.quotes)
    if (Array.isArray(data.payments)) setPayments(data.payments)
    return Promise.resolve()
  }

  const value = {
    settings,
    setSettings,
    clients,
    addClient,
    updateClient,
    invoices,
    addInvoice,
    updateInvoice,
    quotes,
    addQuote,
    payments,
    addPayment,
    exportData,
    importData,
    lang,
    setLang,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
