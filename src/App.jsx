import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import SettingsLayout from './components/SettingsLayout'
import Dashboard from './pages/Dashboard'
import SettingsGeneral from './pages/settings/SettingsGeneral'
import SettingsBusiness from './pages/settings/SettingsBusiness'
import SettingsTax from './pages/settings/SettingsTax'
import SettingsPayments from './pages/settings/SettingsPayments'
import SettingsInvoices from './pages/settings/SettingsInvoices'
import SettingsQuotation from './pages/settings/SettingsQuotation'
import SettingsMail from './pages/settings/SettingsMail'
import SettingsEmails from './pages/settings/SettingsEmails'
import SettingsPdf from './pages/settings/SettingsPdf'
import SettingsTranslate from './pages/settings/SettingsTranslate'
import SettingsExtras from './pages/settings/SettingsExtras'
import SettingsLicenses from './pages/settings/SettingsLicenses'
import SettingsBackup from './pages/settings/SettingsBackup'
import Clients from './pages/Clients'
import ClientAdd from './pages/ClientAdd'
import Invoices from './pages/Invoices'
import InvoiceAdd from './pages/InvoiceAdd'
import Quotes from './pages/Quotes'
import QuoteAdd from './pages/QuoteAdd'
import { AppProvider } from './context/AppContext'

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/new" element={<ClientAdd />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/invoices/new" element={<InvoiceAdd />} />
          <Route path="/quotes" element={<Quotes />} />
          <Route path="/quotes/new" element={<QuoteAdd />} />
          <Route path="/settings" element={<SettingsLayout />}>
            <Route index element={<Navigate to="/settings/general" replace />} />
            <Route path="general" element={<SettingsGeneral />} />
            <Route path="business" element={<SettingsBusiness />} />
            <Route path="tax" element={<SettingsTax />} />
            <Route path="payments" element={<SettingsPayments />} />
            <Route path="invoices" element={<SettingsInvoices />} />
            <Route path="quotation" element={<SettingsQuotation />} />
            <Route path="mail" element={<SettingsMail />} />
            <Route path="emails" element={<SettingsEmails />} />
            <Route path="pdf" element={<SettingsPdf />} />
            <Route path="translate" element={<SettingsTranslate />} />
            <Route path="extras" element={<SettingsExtras />} />
            <Route path="licenses" element={<SettingsLicenses />} />
            <Route path="backup" element={<SettingsBackup />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  )
}
