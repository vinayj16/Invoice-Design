import { useState } from 'react'
import { useApp } from '../../context/AppContext'

export default function SettingsBackup() {
    const { exportData, importData } = useApp()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)

    const handleExport = async () => {
        setLoading(true)
        setError(null)
        setSuccess(null)
        try {
            const data = await exportData()
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `invoice-design-backup-${new Date().toISOString().split('T')[0]}.json`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            setSuccess('Data exported successfully!')
        } catch (err) {
            setError('Failed to export data: ' + (err.response?.data?.error || err.message))
        } finally {
            setLoading(false)
        }
    }

    const handleImport = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        if (!confirm('This will merge/overwrite existing data. Are you sure you want to proceed?')) {
            e.target.value = ''
            return
        }

        setLoading(true)
        setError(null)
        setSuccess(null)
        try {
            const reader = new FileReader()
            reader.onload = async (event) => {
                try {
                    const data = JSON.parse(event.target.result)
                    await importData(data)
                    setSuccess('Data imported successfully!')
                } catch (err) {
                    setError('Invalid backup file: ' + err.message)
                } finally {
                    setLoading(false)
                }
            }
            reader.readAsText(file)
        } catch (err) {
            setError('Failed to read file: ' + err.message)
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Data Management</h1>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-800">Export & Import</h2>
                    <p className="text-sm text-slate-500 mt-1">Download your data or restore from a previous backup.</p>
                </div>

                <div className="p-6 space-y-8">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="p-4 bg-green-50 border border-green-100 text-green-700 rounded-lg text-sm">
                            {success}
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="flex-1 p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                            <h3 className="font-medium text-slate-800 mb-2">Export All Data</h3>
                            <p className="text-sm text-slate-600 mb-6">
                                Create a complete backup of your settings, clients, invoices, and quotations in JSON format.
                            </p>
                            <button
                                onClick={handleExport}
                                disabled={loading}
                                className="w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? 'Processing...' : 'Download JSON Backup'}
                            </button>
                        </div>

                        <div className="flex-1 p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                            <h3 className="font-medium text-slate-800 mb-2">Import Data</h3>
                            <p className="text-sm text-slate-600 mb-6">
                                Restore data from a JSON backup file. This will attempt to merge and update records.
                            </p>
                            <label className="block w-full py-2.5 px-4 bg-white border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 cursor-pointer text-center disabled:opacity-50">
                                {loading ? 'Processing...' : 'Upload JSON File'}
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={handleImport}
                                    disabled={loading}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    </div>

                    <div className="p-4 bg-amber-50 border border-amber-100 text-amber-800 rounded-lg text-sm">
                        <p className="font-semibold flex items-center gap-2 mb-1">
                            ⚠️ Attention
                        </p>
                        <p>
                            Importing data is an advanced operation. Ensure your backup file is from a compatible version of the application. We recommend exporting your current data before attempting an import.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
