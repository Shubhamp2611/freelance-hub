const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const createMilestoneSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be 3-100 characters')
      .max(100, 'Title must be 3-100 characters'),
    amount: z.coerce.number().min(1, 'Amount must be at least 1'),
  }),
};

const milestoneIdParamSchema = {
  params: z.object({ id: objectId }),
};

module.exports = {
  createMilestoneSchema,
  milestoneIdParamSchema,
};
