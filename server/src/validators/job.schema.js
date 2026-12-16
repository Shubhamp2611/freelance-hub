const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const skillItem = z.string().trim().min(1, 'Skill cannot be empty').max(30, 'Skill max 30 characters');

const createJobSchema = {
  body: z.object({
    title: z.string().trim().min(5, 'Title must be 5-100 characters').max(100, 'Title must be 5-100 characters'),
    description: z
      .string()
      .trim()
      .min(20, 'Description must be 20-2000 characters')
      .max(2000, 'Description must be 20-2000 characters'),
    budget: z.coerce.number().min(1, 'Budget must be at least 1'),
    skills: z.array(skillItem).max(10, 'At most 10 skills allowed').optional().default([]),
  }),
};

const updateJobSchema = {
  params: z.object({ id: objectId }),
  body: z
    .object({
      title: z.string().trim().min(5, 'Title must be 5-100 characters').max(100, 'Title must be 5-100 characters'),
      description: z
        .string()
        .trim()
        .min(20, 'Description must be 20-2000 characters')
        .max(2000, 'Description must be 20-2000 characters'),
      budget: z.coerce.number().min(1, 'Budget must be at least 1'),
      skills: z.array(skillItem).max(10, 'At most 10 skills allowed'),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};

const jobIdParamSchema = {
  params: z.object({ id: objectId }),
};

const listJobsSchema = {
  query: z.object({
    search: z.string().trim().optional(),
    skill: z.string().trim().optional(),
    minBudget: z.coerce.number().min(0).optional(),
    maxBudget: z.coerce.number().min(0).optional(),
    status: z.enum(['open', 'closed']).optional().default('open'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  }),
};

module.exports = {
  createJobSchema,
  updateJobSchema,
  jobIdParamSchema,
  listJobsSchema,
};
