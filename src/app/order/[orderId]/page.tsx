'use client'

import { useParams } from 'next/navigation'
import { useOrderStatus } from '@/hooks/useApi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatPrice, formatDate } from '@/lib/utils'
import { CheckCircleIcon, ClockIcon, FireIcon, TruckIcon } from '@heroicons/react/24/solid'
import { PhoneIcon } from '@heroicons/react/24/outline'

const statusConfig = {
  PENDING: { 
    label: 'Order Received', 
    color: 'bg-yellow-100 text-yellow-800',
    icon: ClockIcon,
    description: 'Your order has been received and is being processed.'
  },
  CONFIRMED: { 
    label: 'Confirmed', 
    color: 'bg-blue-100 text-blue-800',
    icon: CheckCircleIcon,
    description: 'Your order has been confirmed by the restaurant.'
  },
  PREPARING: { 
    label: 'Preparing', 
    color: 'bg-orange-100 text-orange-800',
    icon: FireIcon,
    description: 'Your order is being prepared in the kitchen.'
  },
  READY: { 
    label: 'Ready for Pickup', 
    color: 'bg-green-100 text-green-800',
    icon: TruckIcon,
    description: 'Your order is ready! Please wait at your table.'
  },
  SERVED: { 
    label: 'Served', 
    color: 'bg-green-100 text-green-800',
    icon: CheckCircleIcon,
    description: 'Your order has been served. Enjoy your meal!'
  },
  CANCELLED: { 
    label: 'Cancelled', 
    color: 'bg-red-100 text-red-800',
    icon: ClockIcon,
    description: 'Your order has been cancelled.'
  },
}

export default function OrderTrackingPage() {
  const params = useParams()
  const orderId = params.orderId as string
  
  const { order, loading, error } = useOrderStatus(orderId)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order status...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h1>
          <p className="text-gray-600">Sorry, we couldn't find this order.</p>
        </div>
      </div>
    )
  }

  const currentStatus = statusConfig[order.status as keyof typeof statusConfig]
  const StatusIcon = currentStatus.icon

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Order Status</h1>
            <p className="text-gray-600">Order #{order.id.slice(-8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Current Status */}
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-full ${currentStatus.color} mr-4`}>
                <StatusIcon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900">
                  {currentStatus.label}
                </h2>
                <p className="text-gray-600 mt-1">
                  {currentStatus.description}
                </p>
                {order.estimatedCompletionTime && (
                  <p className="text-sm text-gray-500 mt-2">
                    Estimated completion: {formatDate(new Date(order.estimatedCompletionTime))}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Restaurant Info */}
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">{order.restaurant.name}</h3>
              <p className="text-gray-600">Table {order.table.number}</p>
              {order.restaurant.phone && (
                <div className="flex items-center text-gray-600">
                  <PhoneIcon className="w-4 h-4 mr-2" />
                  <span>{order.restaurant.phone}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium">{item.menuItem.name}</h4>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  
                  {item.selectedOptions?.length > 0 && (
                    <div className="text-sm text-gray-600 mt-1">
                      {item.selectedOptions.map((option: any, optIndex: number) => (
                        <div key={optIndex}>
                          {option.variationName}: {option.optionName}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {item.specialInstructions && (
                    <p className="text-sm text-gray-600 italic mt-1">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <span className="font-semibold">
                  {formatPrice(item.totalPrice)}
                </span>
              </div>
            ))}

            {order.specialInstructions && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Special Instructions</h4>
                <p className="text-gray-600 italic">{order.specialInstructions}</p>
              </div>
            )}

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.taxAmount > 0 && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax</span>
                  <span>{formatPrice(order.taxAmount)}</span>
                </div>
              )}
              {order.serviceChargeAmount > 0 && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Service Charge</span>
                  <span>{formatPrice(order.serviceChargeAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-orange-600">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Info */}
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-600 space-y-1">
              <p>Order placed: {formatDate(new Date(order.createdAt))}</p>
              {order.customerName && <p>Customer: {order.customerName}</p>}
              {order.customerPhone && <p>Phone: {order.customerPhone}</p>}
              <p>Payment Status: <Badge variant={order.paymentStatus === 'PAID' ? 'success' : 'warning'}>{order.paymentStatus}</Badge></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}