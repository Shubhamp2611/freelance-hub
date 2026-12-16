const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const applyToJobSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    proposal: z
      .string()
      .trim()
      .min(20, 'Proposal must be 20-1000 characters')
      .max(1000, 'Proposal must be 20-1000 characters'),
    bidAmount: z.coerce.number().min(1, 'Bid amount must be at least 1'),
  }),
};

const updateApplicationStatusSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(['accepted', 'rejected'], {
      errorMap: () => ({ message: 'Status must be accepted or rejected' }),
    }),
  }),
};

module.exports = {
  applyToJobSchema,
  updateApplicationStatusSchema,
};
