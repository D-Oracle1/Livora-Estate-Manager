import { z } from 'zod';

// ============================================================
// AUTH SCHEMAS
// ============================================================

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signupSchema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters').max(50),
  last_name: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
  invite_code: z.string().optional(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

// ============================================================
// ESTATE SCHEMAS
// ============================================================

export const estateSchema = z.object({
  name: z.string().min(3, 'Estate name must be at least 3 characters').max(100),
  address: z.string().min(5, 'Address is required').max(200),
  city: z.string().min(2, 'City is required').max(100),
  state: z.string().min(2, 'State is required').max(100),
  country: z.string().default('Nigeria'),
});

// ============================================================
// BLOCK SCHEMAS
// ============================================================

export const blockSchema = z.object({
  name: z.string().min(1, 'Block name is required').max(50),
  description: z.string().optional(),
  floor_count: z.coerce.number().min(1).max(100).default(1),
});

// ============================================================
// APARTMENT SCHEMAS
// ============================================================

export const apartmentSchema = z.object({
  block_id: z.string().uuid().optional(),
  unit_number: z.string().min(1, 'Unit number is required').max(20),
  floor: z.coerce.number().min(0).max(200).default(1),
  bedrooms: z.coerce.number().min(0).max(20).default(1),
  bathrooms: z.coerce.number().min(0).max(20).default(1),
  area_sqm: z.coerce.number().positive().optional(),
  monthly_rent: z.coerce.number().nonnegative().optional(),
  service_charge: z.coerce.number().nonnegative().default(0),
  description: z.string().optional(),
});

// ============================================================
// LEASE SCHEMAS
// ============================================================

export const leaseSchema = z.object({
  apartment_id: z.string().uuid('Please select an apartment'),
  resident_id: z.string().uuid('Please select a resident'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  monthly_rent: z.coerce.number().positive('Monthly rent must be positive'),
  security_deposit: z.coerce.number().nonnegative().default(0),
  notes: z.string().optional(),
});

// ============================================================
// PAYMENT SCHEMAS
// ============================================================

export const paymentSchema = z.object({
  resident_id: z.string().uuid(),
  apartment_id: z.string().uuid(),
  amount: z.coerce.number().positive('Amount must be positive'),
  payment_type: z.enum(['rent', 'service_charge', 'utility', 'penalty', 'deposit', 'other']),
  status: z.enum(['pending', 'paid', 'overdue', 'waived', 'partial']).default('pending'),
  due_date: z.string().min(1, 'Due date is required'),
  payment_method: z.string().optional(),
  notes: z.string().optional(),
  period_month: z.coerce.number().min(1).max(12).optional(),
  period_year: z.coerce.number().min(2020).max(2100).optional(),
});

// ============================================================
// MAINTENANCE SCHEMAS
// ============================================================

export const maintenanceRequestSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().min(10, 'Please provide more detail about the issue').max(2000),
  category: z.enum(['plumbing', 'electrical', 'hvac', 'carpentry', 'cleaning', 'security', 'internet', 'other']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
});

export const maintenanceAssignSchema = z.object({
  technician_id: z.string().uuid('Please select a technician'),
  scheduled_at: z.string().optional(),
  estimated_cost: z.coerce.number().nonnegative().optional(),
});

export const maintenanceUpdateSchema = z.object({
  status: z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed']),
  note: z.string().optional(),
  actual_cost: z.coerce.number().nonnegative().optional(),
});

// ============================================================
// COMMUNITY SCHEMAS
// ============================================================

export const postSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Post content is required').max(5000),
  visibility: z.enum(['estate', 'block', 'public']),
  is_anonymous: z.boolean(),
  block_id: z.string().uuid().optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000),
  is_anonymous: z.boolean().default(false),
  parent_id: z.string().uuid().optional(),
});

// ============================================================
// VISITOR SCHEMAS
// ============================================================

export const visitorSchema = z.object({
  visitor_name: z.string().min(2, 'Visitor name is required').max(100),
  visitor_phone: z.string().optional(),
  vehicle_plate: z.string().max(20).optional(),
  purpose: z.string().max(200).optional(),
  expected_at: z.string().min(1, 'Expected arrival time is required'),
  valid_until: z.string().min(1, 'Valid until time is required'),
});

// ============================================================
// SECURITY ALERT SCHEMAS
// ============================================================

export const alertSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().min(10, 'Please provide more details').max(2000),
  level: z.enum(['info', 'warning', 'critical']),
  location: z.string().max(200).optional(),
});

// ============================================================
// MESSAGE SCHEMAS
// ============================================================

export const messageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000),
  reply_to: z.string().uuid().optional(),
});

export const newConversationSchema = z.object({
  participant_ids: z.array(z.string().uuid()).min(1, 'Select at least one participant'),
  name: z.string().min(1).max(100).optional(),
  is_group: z.boolean().default(false),
});

// ============================================================
// PROFILE SCHEMAS
// ============================================================

export const updateProfileSchema = z.object({
  first_name: z.string().min(2).max(50),
  last_name: z.string().min(2).max(50),
  phone: z.string().optional(),
});

// Types
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type EstateInput = z.infer<typeof estateSchema>;
export type BlockInput = z.infer<typeof blockSchema>;
export type ApartmentInput = z.infer<typeof apartmentSchema>;
export type LeaseInput = z.infer<typeof leaseSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type MaintenanceRequestInput = z.infer<typeof maintenanceRequestSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type VisitorInput = z.infer<typeof visitorSchema>;
export type AlertInput = z.infer<typeof alertSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
