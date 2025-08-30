import { NextRequest } from 'next/server'
import { ApiResponseHandler, withErrorHandling } from '@/lib/api/response'
import { validateRequest, createOrderSchema, CreateOrderData } from '@/lib/api/validation'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await request.json()
    
    // Validate request data
    const validation = validateRequest(createOrderSchema, body)
    if (!validation.success) {
      return ApiResponseHandler.validation(validation.errors)
    }

    const data: CreateOrderData = validation.data

    // Verify table exists and belongs to restaurant
    const table = await prisma.table.findFirst({
      where: {
        id: data.tableId,
        restaurantId: body.restaurantId // This should be passed in the request
      }
    })

    if (!table) {
      return ApiResponseHandler.notFound('Table not found')
    }

    // Calculate order totals
    let subtotal = 0
    const orderItems = []

    for (const item of data.items) {
      // Get menu item with pricing
      const menuItem = await prisma.menuItem.findUnique({
        where: { id: item.menuItemId },
        include: {
          variations: {
            include: {
              options: true
            }
          }
        }
      })

      if (!menuItem || !menuItem.isAvailable) {
        return ApiResponseHandler.error(`Menu item ${item.menuItemId} is not available`)
      }

      // Calculate item price with options
      let unitPrice = menuItem.price
      const selectedOptions = []

      for (const selectedOption of item.selectedOptions || []) {
        const variation = menuItem.variations.find(v => v.id === selectedOption.variationId)
        const option = variation?.options.find(o => o.id === selectedOption.optionId)
        
        if (option) {
          unitPrice += option.priceAdjustment
          selectedOptions.push({
            variationId: selectedOption.variationId,
            optionId: selectedOption.optionId,
            variationName: selectedOption.variationName,
            optionName: selectedOption.optionName,
            priceAdjustment: option.priceAdjustment,
          })
        }
      }

      const totalPrice = unitPrice * item.quantity
      subtotal += totalPrice

      orderItems.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        specialInstructions: item.specialInstructions,
        selectedOptions
      })
    }

    // Get restaurant settings for tax calculation
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: body.restaurantId },
      include: { settings: true }
    })

    const taxRate = restaurant?.settings?.taxRate || 0
    const serviceChargeRate = restaurant?.settings?.serviceChargeRate || 0
    
    const taxAmount = subtotal * taxRate
    const serviceChargeAmount = subtotal * serviceChargeRate
    const totalAmount = subtotal + taxAmount + serviceChargeAmount

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          restaurantId: body.restaurantId,
          tableId: data.tableId,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          specialInstructions: data.specialInstructions,
          subtotal,
          taxAmount,
          serviceChargeAmount,
          totalAmount,
          status: 'PENDING',
          paymentStatus: 'PENDING',
        }
      })

      // Create order items
      for (const item of orderItems) {
        const orderItem = await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
            specialInstructions: item.specialInstructions,
          }
        })

        // Create selected options
        for (const option of item.selectedOptions) {
          await tx.selectedOption.create({
            data: {
              orderItemId: orderItem.id,
              variationId: option.variationId,
              optionId: option.optionId,
              variationName: option.variationName,
              optionName: option.optionName,
              priceAdjustment: option.priceAdjustment,
            }
          })
        }
      }

      // Update table status to occupied
      await tx.table.update({
        where: { id: data.tableId },
        data: { 
          status: 'OCCUPIED',
          currentOrderId: newOrder.id
        }
      })

      return newOrder
    })

    // Fetch complete order with items
    const completeOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
              }
            },
            selectedOptions: true,
          }
        },
        table: {
          select: {
            id: true,
            number: true,
          }
        }
      }
    })

    return ApiResponseHandler.created(completeOrder, 'Order created successfully')
  })()
}