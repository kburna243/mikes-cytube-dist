import { defineModule } from './module.js';
import { registerModule } from './registry.js';

export interface CreateInvoiceInput {
  invoiceNumber: string;
  amount: number;
}

export const dummyBillingModule = defineModule({
  id: 'dummy-billing',
  version: '1.0.0',
  dataClass: 'internal',
  requires: [],
  permissions: ['billing:read', 'billing:write'],
  events: ['INVOICE_PROPOSED', 'INVOICE_CREATED'],
  operations: [
    {
      id: 'get-invoices',
      name: 'List Invoices',
      description: 'Lists all invoices for the authenticated tenant',
      kind: 'read',
      dataClass: 'internal',
      requiredRoles: ['admin', 'member'],
      schema: {
        type: 'object',
        properties: {},
      },
      handler: async (_input, ctx) => {
        const client = ctx.dbClient;
        if (!client) {
          throw new Error('Database client missing in execution context.');
        }

        const res = await client.query(
          `SELECT id, invoice_number, total_amount, currency, status, gobd_status 
           FROM invoices 
           ORDER BY created_at DESC`
        );
        return {
          data: {
            invoices: res.rows,
            count: res.rows.length,
          },
        };
      },
    },
    {
      id: 'create-invoice',
      name: 'Create Invoice',
      description: 'Stages a new invoice creation, calculates tax/total, and requires admin approval before execution',
      kind: 'change',
      dataClass: 'internal',
      requiredRoles: ['admin'], // Only admin can approve this change!
      schema: {
        type: 'object',
        properties: {
          invoiceNumber: { type: 'string' },
          amount: { type: 'number' },
        },
        required: ['invoiceNumber', 'amount'],
      },
      plan: async (input: CreateInvoiceInput) => {
        // Stage 1 Probelauf (Dry-run): calculates changes without DB mutation
        const tax = Number((input.amount * 0.19).toFixed(2));
        const total = Number((input.amount + tax).toFixed(2));
        return {
          title: `Rechnung ${input.invoiceNumber} anlegen`,
          category: 'RECHNUNG',
          confidence: 0.99,
          changes: {
            operation: 'INSERT_INVOICE',
            invoiceNumber: input.invoiceNumber,
            netAmount: input.amount,
            tax,
            totalAmount: total,
            status: 'FREIGEGEBEN',
          },
        };
      },
      handler: async (input: CreateInvoiceInput, ctx) => {
        // Stage 3 Ausführen: Executed upon approval
        const client = ctx.dbClient;
        if (!client) {
          throw new Error('Database client missing in execution context.');
        }

        const tax = Number((input.amount * 0.19).toFixed(2));
        const total = Number((input.amount + tax).toFixed(2));
        const invoiceId = `inv-dummy-${input.invoiceNumber.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

        await client.query(
          `INSERT INTO invoices (
             id, tenant_id, invoice_number, total_amount, currency, status, gobd_status, issue_date, due_date, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, 'EUR', 'FREIGEGEBEN', 'FESTGESETZT', NOW(), NOW() + interval '14 days', NOW(), NOW())`,
          [invoiceId, ctx.tenantId, input.invoiceNumber, total]
        );

        return {
          data: {
            id: invoiceId,
            invoiceNumber: input.invoiceNumber,
            totalAmount: total,
            status: 'FREIGEGEBEN',
          },
          changes: {
            insertedInvoiceId: invoiceId,
            invoiceNumber: input.invoiceNumber,
            totalAmount: total,
          },
        };
      },
      verify: async (result, ctx) => {
        // Stage 4 Prüfen: Verification that invoice was persisted
        const client = ctx.dbClient;
        if (!client) {
          throw new Error('Database client missing in execution context.');
        }

        const check = await client.query(
          `SELECT id, status FROM invoices WHERE id = $1`,
          [result.data.id]
        );
        return check.rows.length === 1 && check.rows[0].status === 'FREIGEGEBEN';
      },
    },
  ],
});

// Decentralized self-registration upon loading
registerModule(dummyBillingModule);
