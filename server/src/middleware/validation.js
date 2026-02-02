import Joi from 'joi'

// Validation middleware factory
export const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        })

        if (error) {
            return res.status(400).json({
                error: 'Validation error',
                message: error.details[0].message,
                details: error.details.map(d => ({
                    field: d.path.join('.'),
                    message: d.message
                }))
            })
        }

        req.validatedBody = value
        next()
    }
}

// Validation schemas
export const schemas = {
    // Auth schemas
    register: Joi.object({
        name: Joi.string().min(2).max(100).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).max(100).required()
    }),

    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    }),

    // Client schema
    client: Joi.object({
        name: Joi.string().min(2).max(200).required(),
        email: Joi.string().email().allow('', null),
        phone: Joi.string().max(50).allow('', null),
        address: Joi.string().max(500).allow('', null),
        city: Joi.string().max(100).allow('', null),
        state: Joi.string().max(100).allow('', null),
        zip: Joi.string().max(20).allow('', null),
        country: Joi.string().max(100).allow('', null),
        taxId: Joi.string().max(50).allow('', null)
    }),

    // Line item schema (used in invoice and quote)
    lineItem: Joi.object({
        id: Joi.string().allow('', null),
        qty: Joi.number().min(0).required(),
        name: Joi.string().required(),
        description: Joi.string().allow('', null),
        rate: Joi.number().min(0).required(),
        amount: Joi.number().min(0).required()
    }),

    // Invoice schema
    invoice: Joi.object({
        clientId: Joi.string().uuid().required(),
        date: Joi.date().required(),
        dueDate: Joi.date().required(),
        lineItems: Joi.array().items(Joi.object({
            id: Joi.string().allow('', null),
            qty: Joi.number().min(0).required(),
            name: Joi.string().required(),
            description: Joi.string().allow('', null),
            rate: Joi.number().min(0).required(),
            amount: Joi.number().min(0).required()
        })).min(1).required(),
        subtotal: Joi.number().min(0).required(),
        tax: Joi.number().min(0).default(0),
        total: Joi.number().min(0).required(),
        notes: Joi.string().max(1000).allow('', null),
        status: Joi.string().valid('unpaid', 'paid', 'overdue').default('unpaid')
    }),

    // Quotation schema
    quotation: Joi.object({
        clientId: Joi.string().uuid().required(),
        date: Joi.date().required(),
        validityDate: Joi.date().required(),
        lineItems: Joi.array().items(Joi.object({
            id: Joi.string().allow('', null),
            qty: Joi.number().min(0).required(),
            name: Joi.string().required(),
            description: Joi.string().allow('', null),
            rate: Joi.number().min(0).required(),
            amount: Joi.number().min(0).required()
        })).min(1).required(),
        subtotal: Joi.number().min(0).required(),
        tax: Joi.number().min(0).default(0),
        total: Joi.number().min(0).required(),
        notes: Joi.string().max(1000).allow('', null)
    }),

    // Settings schema (flexible - accepts any JSON object)
    settings: Joi.object().unknown(true),

    // Invoice status update
    invoiceStatus: Joi.object({
        status: Joi.string().valid('unpaid', 'paid', 'overdue').required()
    }),

    // Payment schema
    payment: Joi.object({
        invoiceId: Joi.string().uuid().required(),
        amount: Joi.number().min(0).required(),
        date: Joi.date().required(),
        method: Joi.string().max(50).required(),
        notes: Joi.string().max(500).allow('', null)
    })
}
