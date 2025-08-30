import { z } from 'zod'

// User validation schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['RESTAURANT_OWNER', 'STAFF']),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Restaurant validation schemas
export const createRestaurantSchema = z.object({
  name: z.string().min(2, 'Restaurant name must be at least 2 characters'),
  description: z.string().optional(),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
  email: z.string().email('Invalid email address'),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
})

export const updateRestaurantSchema = createRestaurantSchema.partial()

// Menu validation schemas
export const createMenuCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  description: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
})

export const updateMenuCategorySchema = createMenuCategorySchema.partial()

export const createMenuItemSchema = z.object({
  categoryId: z.string().cuid('Invalid category ID'),
  name: z.string().min(1, 'Item name is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  allergens: z.array(z.string()).optional().default([]),
  dietaryInfo: z.array(z.enum([
    'VEGETARIAN',
    'VEGAN', 
    'GLUTEN_FREE',
    'DAIRY_FREE',
    'NUT_FREE',
    'KETO',
    'HALAL',
    'KOSHER'
  ])).optional().default([]),
  preparationTime: z.number().int().positive().optional(),
  sortOrder: z.number().int().min(0).optional(),
  variations: z.array(z.object({
    name: z.string().min(1, 'Variation name is required'),
    priceAdjustment: z.number().default(0),
    isRequired: z.boolean().default(false),
    options: z.array(z.object({
      name: z.string().min(1, 'Option name is required'),
      priceAdjustment: z.number().default(0),
      isDefault: z.boolean().default(false),
    })).min(1, 'At least one option is required'),
  })).optional().default([]),
})

export const updateMenuItemSchema = createMenuItemSchema.partial()

// Table validation schemas
export const createTableSchema = z.object({
  number: z.string().min(1, 'Table number is required'),
  capacity: z.number().int().min(1, 'Capacity must be at least 1'),
})

export const updateTableSchema = createTableSchema.partial().extend({
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'OUT_OF_SERVICE']).optional(),
})

// Order validation schemas
export const createOrderSchema = z.object({
  tableId: z.string().cuid('Invalid table ID'),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  items: z.array(z.object({
    menuItemId: z.string().cuid('Invalid menu item ID'),
    quantity: z.number().int().min(1, 'Quantity must be at least 1'),
    selectedOptions: z.array(z.object({
      variationId: z.string().cuid('Invalid variation ID'),
      optionId: z.string().cuid('Invalid option ID'),
      variationName: z.string(),
      optionName: z.string(),
      priceAdjustment: z.number(),
    })).optional().default([]),
    specialInstructions: z.string().optional(),
  })).min(1, 'At least one item is required'),
  specialInstructions: z.string().optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED']),
  estimatedCompletionTime: z.string().datetime().optional(),
})

// Validation helper function
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  try {
    const validatedData = schema.parse(data)
    return { success: true, data: validatedData }
  } catch (error) {
    console.error('Validation error details:', error) // Debug log
    
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {}
      error.issues.forEach((err) => {
        const path = err.path.join('.')
        errors[path] = err.message
      })
      return { success: false, errors }
    }
    
    // Fallback for other validation errors
    console.error('Non-ZodError validation failure:', error)
    return { success: false, errors: { general: 'Validation failed' } }
  }
}

export type RegisterData = z.infer<typeof registerSchema>
export type LoginData = z.infer<typeof loginSchema>
export type CreateRestaurantData = z.infer<typeof createRestaurantSchema>
export type UpdateRestaurantData = z.infer<typeof updateRestaurantSchema>
export type CreateMenuCategoryData = z.infer<typeof createMenuCategorySchema>
export type UpdateMenuCategoryData = z.infer<typeof updateMenuCategorySchema>
export type CreateMenuItemData = z.infer<typeof createMenuItemSchema>
export type UpdateMenuItemData = z.infer<typeof updateMenuItemSchema>
export type CreateTableData = z.infer<typeof createTableSchema>
export type UpdateTableData = z.infer<typeof updateTableSchema>
export type CreateOrderData = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusData = z.infer<typeof updateOrderStatusSchema>