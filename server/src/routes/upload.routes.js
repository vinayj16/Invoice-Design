import express from 'express'
import { authenticate } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'

const router = express.Router()

router.post('/logo', authenticate, upload.single('logo'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' })
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/logos/${req.file.filename}`
    res.json({ url: fileUrl })
})

export default router
