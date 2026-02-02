import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Default settings matching frontend defaults
const defaultSettings = {
    general: {
        companyName: 'Ultrakey IT Solutions Private Limited',
        yearStart: '01 Apr',
        yearEnd: '31 Mar',
        preDefinedLineItemsText: '1| .com/in Domain Registration Charges per year | 1600 | Domain Registration Per Year\\n1| Hosting Plan for 1 year | 2500 | Web Hosting Space for 1 year\\n1| SSL Certificate for 1 Year | 1200 | SSL Certificate for 1 Year',
        preDefinedLineItems: [
            { id: '1', qty: 1, name: '.com/in Domain Registration Charges per year', rate: 1600, description: 'Domain Registration Per Year', amount: 1600 },
            { id: '2', qty: 1, name: 'Hosting Plan for 1 year', rate: 2500, description: 'Web Hosting Space for 1 year', amount: 2500 },
            { id: '3', qty: 1, name: 'SSL Certificate for 1 Year', rate: 1200, description: 'SSL Certificate for 1 Year', amount: 1200 },
        ],
    },
    business: {
        legalName: 'Ultrakey IT Solutions Private Limited',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: 'India',
        phone: '+91 63004 40316',
        email: 'support@ultrakeyit.com',
        website: 'www.ultrakeyit.com',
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
        subjectInvoice: 'Invoice from {{company}}',
        subjectQuotation: 'Quotation from {{company}}',
        body: 'Please find attached your {{type}}.\\n\\nThank you for your business.',
        greeting: 'Hi {{client_name}},',
        message: 'You have a new invoice available ( {{invoice_number}} ) which can be viewed at',
        viewLinkPlaceholder: 'https://www.example.com/invoice/{{invoice_number}}',
        buttonText: 'View this invoice online',
        footer: 'Copyright {{year}}. {{company}}',
    },
    payments: {
        currencySymbol: '₹',
        currencyPosition: 'left',
        thousandSeparator: '.',
        decimalSeparator: '.',
        numberDecimals: 2,
        paymentPage: 'Payment',
        paymentPageFooter: 'Thanks for choosing <a href="https://ultrakeyit.com" target="_blank">Ultrakey IT Solutions Private Limited</a> | <a href="mailto:support@ultrakeyit.com">support@ultrakeyit.com</a>',
        bank: '',
        genericPayment: 'Pay Invoice amount via one of the options mentioned in the below\\n<a href="https://pages.razorpay.com/ultrakeyitinvoices" target="_blank">1. Click here for Online Payment through Razorpay</a>',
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
        fromName: 'Ultrakey IT',
        fromEmail: 'support@ultrakeyit.com',
        replyTo: 'support@ultrakeyit.com',
        bccClient: true,
        quoteEnabled: true,
        quoteSubject: 'New quotation {{quote_number}} available',
        quoteBody: 'You have new quote available ( {{quote_number}} ) which can be viewed at {{quote_link}}.',
        quoteButton: 'View this quotation online',
        invoiceEnabled: true,
        invoiceSubject: 'New invoice {{invoice_number}} available',
        invoiceBody: 'You have new invoice available ( {{invoice_number}} ) which can be viewed at {{invoice_link}}.',
        invoiceButton: 'View this invoice online',
        paymentEnabled: true,
        paymentSubject: 'Thank you for your payment',
        paymentBody: 'Thanks for your payment of {{amount}}. Invoice {{invoice_number}} has been marked as paid.',
        reminderEnabled: true,
        reminderDays: ['7', '1'],
        reminderSubject: 'Payment reminder for invoice {{invoice_number}}',
        reminderBody: 'This is a friendly reminder that invoice {{invoice_number}} is due on {{due_date}}.',
    },
}

async function main() {
    console.log('🌱 Seeding database...')

    // Create demo user
    const hashedPassword = await bcrypt.hash('password123', 10)

    const user = await prisma.user.upsert({
        where: { email: 'demo@ultrakeyit.com' },
        update: {},
        create: {
            email: 'demo@ultrakeyit.com',
            password: hashedPassword,
            name: 'Demo User',
        },
    })

    console.log('✅ Created demo user:', user.email)

    // Create default settings for demo user
    const sections = Object.keys(defaultSettings)
    for (const section of sections) {
        await prisma.settings.upsert({
            where: {
                userId_section: {
                    userId: user.id,
                    section,
                },
            },
            update: {
                data: defaultSettings[section],
            },
            create: {
                userId: user.id,
                section,
                data: defaultSettings[section],
            },
        })
        console.log(`✅ Created/Updated settings section: ${section}`)
    }

    // Create sample client
    const client = await prisma.client.create({
        data: {
            userId: user.id,
            name: 'Sample Client Corp',
            email: 'client@example.com',
            phone: '+91 98765 43210',
            address: '123 Business Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            zip: '400001',
            country: 'India',
            taxId: 'GSTIN123456',
        },
    })

    console.log('✅ Created sample client:', client.name)

    // Create sample invoice
    const invoice = await prisma.invoice.create({
        data: {
            userId: user.id,
            clientId: client.id,
            number: 'INV0001',
            date: new Date(),
            dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
            subtotal: 5300,
            tax: 954,
            total: 6254,
            status: 'unpaid',
            lineItems: [
                { id: '1', qty: 1, name: '.com Domain Registration', description: 'Domain for 1 year', rate: 1600, amount: 1600 },
                { id: '2', qty: 1, name: 'Web Hosting', description: 'Hosting plan for 1 year', rate: 2500, amount: 2500 },
                { id: '3', qty: 1, name: 'SSL Certificate', description: 'SSL for 1 year', rate: 1200, amount: 1200 },
            ],
            notes: 'Thank you for your business!',
        },
    })

    console.log('✅ Created sample invoice:', invoice.number)

    // Create sample quotation
    const quote = await prisma.quotation.create({
        data: {
            userId: user.id,
            clientId: client.id,
            number: 'QUO0001',
            date: new Date(),
            validityDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            subtotal: 25000,
            tax: 4500,
            total: 29500,
            lineItems: [
                { id: '1', qty: 1, name: 'Website Development', description: 'Custom website design & development', rate: 25000, amount: 25000 },
            ],
            notes: 'Looking forward to working with you!',
        },
    })

    console.log('✅ Created sample quotation:', quote.number)

    console.log('🎉 Database seeding completed!')
    console.log('\n📧 Demo Login Credentials:')
    console.log('Email: demo@ultrakeyit.com')
    console.log('Password: password123')
}

main()
    .catch((e) => {
        console.error('❌ Seeding error:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
