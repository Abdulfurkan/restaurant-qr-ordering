'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CustomerProvider, useCustomer } from '@/contexts/CustomerContext'
import { useCreateOrder } from '@/hooks/useApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/utils'
import { ArrowLeftIcon, CreditCardIcon, UserIcon, PhoneIcon } from '@heroicons/react/24/outline'

function CheckoutPageContent() {
  const params = useParams()
  const router = useRouter()
  const restaurantId = params.restaurantId as string
  const tableNumber = params.tableNumber as string
  
  const { state, setCustomerInfo, clearCart } = useCustomer()
  const { createOrder, loading, error } = useCreateOrder()
  
  const [customerName, setCustomerName] = useState(state.customerInfo.name)
  const [customerPhone, setCustomerPhone] = useState(state.customerInfo.phone)
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitOrder = async () => {
    if (state.cart.length === 0 || !customerName.trim()) {
      alert('Please fill in required fields')
      return
    }

    setIsSubmitting(true)
    try {
      setCustomerInfo(customerName.trim(), customerPhone.trim())
      
      const orderData = {
        restaurantId,
        tableId: state.tableId!,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || undefined,
        specialInstructions: specialInstructions.trim() || undefined,
        items: state.cart.map(item => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity,
          selectedOptions: item.selectedOptions,
          specialInstructions: item.specialInstructions,
        }))
      }

      const order = await createOrder(orderData)
      if (order) {
        clearCart()
        router.push(`/order/${order.id}`)
      }
    } catch (err) {
      console.error('Order submission failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (state.cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Cart is Empty</h1>
          <Button onClick={() => router.back()}>Back to Menu</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center">
            <Button variant="ghost" onClick={() => router.back()} className="mr-3">
              <ArrowLeftIcon className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
              <p className="text-sm text-gray-600">Table {tableNumber}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.cart.map((item, index) => (
              <div key={index} className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium">{item.menuItem.name}</h4>
                  <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold">{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total</span>
                <span className="text-orange-600">{formatPrice(state.orderTotal)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UserIcon className="w-5 h-5 mr-2" />
              Your Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
            />
            <Input
              label="Phone Number (Optional)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Your phone number"
            />
            <div>
              <label className="block text-sm font-medium mb-2">
                Special Instructions (Optional)
              </label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special requests for your order..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="space-y-3">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          
          <Button
            onClick={handleSubmitOrder}
            disabled={isSubmitting || loading || !customerName.trim()}
            className="w-full"
            size="lg"
            loading={isSubmitting || loading}
          >
            {isSubmitting || loading ? 'Placing Order...' : `Place Order - ${formatPrice(state.orderTotal)}`}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <CustomerProvider>
      <CheckoutPageContent />
    </CustomerProvider>
  )
}