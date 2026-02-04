import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

import authRoutes from './src/routes/auth.routes.js'
import settingsRoutes from './src/routes/settings.routes.js'
import clientRoutes from './src/routes/client.routes.js'
import invoiceRoutes from './src/routes/invoice.routes.js'
import quoteRoutes from './src/routes/quote.routes.js'
import paymentRoutes from './src/routes/payment.routes.js'
import dataRoutes from './src/routes/data.routes.js'
import uploadRoutes from './src/routes/upload.routes.js'

import { errorHandler } from './src/middleware/errorHandler.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

const uploadsDir = path.join(__dirname, process.env.UPLOAD_DIR || 'uploads')
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
}

app.use(helmet())

app.use(
    cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true,
    })
)

const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: 'Too many requests from this IP, please try again later.',
})
app.use('/api/', limiter)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/uploads', express.static(uploadsDir))

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/invoices', invoiceRoutes)
app.use('/api/quotes', quoteRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/data', dataRoutes)
app.use('/api/upload', uploadRoutes)

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

app.use(errorHandler)

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`)
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`)
    console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`)
})

export default app
