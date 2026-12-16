const { z } = require('zod');

const registerSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name must be 2-50 characters').max(50, 'Name must be 2-50 characters'),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/\d/, 'Password must contain at least one number'),
    role: z.enum(['client', 'freelancer'], {
      errorMap: () => ({ message: 'Role must be client or freelancer' }),
    }),
  }),
};

const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
};

module.exports = {
  registerSchema,
  loginSchema,
};
