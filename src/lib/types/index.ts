export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  restaurantId?: string
  createdAt: Date
  updatedAt: Date
}

export enum UserRole {
  RESTAURANT_OWNER = 'RESTAURANT_OWNER',
  STAFF = 'STAFF',
  CUSTOMER = 'CUSTOMER'
}

export interface Restaurant {
  id: string
  name: string
  description?: string
  logo?: string
  address: string
  phone: string
  email: string
  website?: string
  ownerId: string
  tables: Table[]
  menus: MenuCategory[]
  orders: Order[]
  settings: RestaurantSettings
  createdAt: Date
  updatedAt: Date
}

export interface RestaurantSettings {
  id: string
  restaurantId: string
  currency: string
  taxRate: number
  serviceChargeRate: number
  acceptsOnlinePayments: boolean
  requiresTableService: boolean
  autoAcceptOrders: boolean
  operatingHours: OperatingHours[]
}

export interface OperatingHours {
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  openTime: string
  closeTime: string
  isOpen: boolean
}

export interface Table {
  id: string
  restaurantId: string
  number: string
  capacity: number
  qrCode: string
  status: TableStatus
  currentOrderId?: string
  createdAt: Date
  updatedAt: Date
}

export enum TableStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE'
}

export interface MenuCategory {
  id: string
  restaurantId: string
  name: string
  description?: string
  sortOrder: number
  isActive: boolean
  items: MenuItem[]
  createdAt: Date
  updatedAt: Date
}

export interface MenuItem {
  id: string
  categoryId: string
  name: string
  description?: string
  price: number
  image?: string
  isAvailable: boolean
  allergens: string[]
  dietaryInfo: DietaryInfo[]
  preparationTime?: number // in minutes
  sortOrder: number
  variations: MenuItemVariation[]
  createdAt: Date
  updatedAt: Date
}

export enum DietaryInfo {
  VEGETARIAN = 'VEGETARIAN',
  VEGAN = 'VEGAN',
  GLUTEN_FREE = 'GLUTEN_FREE',
  DAIRY_FREE = 'DAIRY_FREE',
  NUT_FREE = 'NUT_FREE',
  KETO = 'KETO',
  HALAL = 'HALAL',
  KOSHER = 'KOSHER'
}

export interface MenuItemVariation {
  id: string
  menuItemId: string
  name: string
  priceAdjustment: number
  isRequired: boolean
  options: MenuItemOption[]
}

export interface MenuItemOption {
  id: string
  variationId: string
  name: string
  priceAdjustment: number
  isDefault: boolean
}

export interface Order {
  id: string
  restaurantId: string
  tableId: string
  customerName?: string
  customerPhone?: string
  status: OrderStatus
  items: OrderItem[]
  subtotal: number
  taxAmount: number
  serviceChargeAmount: number
  totalAmount: number
  paymentStatus: PaymentStatus
  paymentMethod?: PaymentMethod
  specialInstructions?: string
  estimatedCompletionTime?: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  SERVED = 'SERVED',
  CANCELLED = 'CANCELLED'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export enum PaymentMethod {
  CARD = 'CARD',
  CASH = 'CASH',
  DIGITAL_WALLET = 'DIGITAL_WALLET'
}

export interface OrderItem {
  id: string
  orderId: string
  menuItemId: string
  quantity: number
  unitPrice: number
  totalPrice: number
  selectedOptions: SelectedOption[]
  specialInstructions?: string
  menuItem: MenuItem
}

export interface SelectedOption {
  variationId: string
  optionId: string
  variationName: string
  optionName: string
  priceAdjustment: number
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
  selectedOptions: SelectedOption[]
  specialInstructions?: string
  totalPrice: number
}

export interface CustomerSession {
  id: string
  restaurantId: string
  tableId: string
  sessionToken: string
  customerName?: string
  customerPhone?: string
  currentOrderId?: string
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Form Types
export interface CreateRestaurantForm {
  name: string
  description?: string
  address: string
  phone: string
  email: string
  website?: string
}

export interface CreateMenuCategoryForm {
  name: string
  description?: string
}

export interface CreateMenuItemForm {
  categoryId: string
  name: string
  description?: string
  price: number
  image?: File
  allergens: string[]
  dietaryInfo: DietaryInfo[]
  preparationTime?: number
  variations: MenuItemVariationForm[]
}

export interface MenuItemVariationForm {
  name: string
  priceAdjustment: number
  isRequired: boolean
  options: MenuItemOptionForm[]
}

export interface MenuItemOptionForm {
  name: string
  priceAdjustment: number
  isDefault: boolean
}

export interface CreateTableForm {
  number: string
  capacity: number
}

export interface CustomerOrderForm {
  customerName?: string
  customerPhone?: string
  items: CartItem[]
  specialInstructions?: string
}

// Analytics Types
export interface SalesAnalytics {
  totalRevenue: number
  totalOrders: number
  averageOrderValue: number
  revenueByPeriod: PeriodData[]
  ordersByPeriod: PeriodData[]
  popularItems: PopularItem[]
  peakHours: PeakHour[]
}

export interface PeriodData {
  period: string
  value: number
}

export interface PopularItem {
  menuItemId: string
  menuItemName: string
  quantitySold: number
  revenue: number
}

export interface PeakHour {
  hour: number
  orderCount: number
  revenue: number
}

// WebSocket Types
export interface WebSocketMessage {
  type: string
  payload: any
  restaurantId?: string
  tableId?: string
  orderId?: string
}

export interface OrderUpdateMessage extends WebSocketMessage {
  type: 'ORDER_UPDATE'
  payload: {
    order: Order
    status: OrderStatus
    estimatedCompletionTime?: Date
  }
}

export interface NewOrderMessage extends WebSocketMessage {
  type: 'NEW_ORDER'
  payload: {
    order: Order
  }
}