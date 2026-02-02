import express from 'express'
import { getClients, createClient, getClient, updateClient, deleteClient } from '../controllers/client.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, schemas } from '../middleware/validation.js'

const router = express.Router()

router.use(authenticate)

router.get('/', getClients)
router.post('/', validate(schemas.client), createClient)
router.get('/:id', getClient)
router.put('/:id', validate(schemas.client), updateClient)
router.delete('/:id', deleteClient)

export default router
