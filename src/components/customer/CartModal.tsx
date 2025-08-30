'use client'

import { useState } from 'react'
import { useCustomer } from '@/contexts/CustomerContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/utils'
import { CartItem } from '@/lib/types'
import { PlusIcon, MinusIcon, TrashIcon, ShoppingBagIcon } from '@heroicons/react/24/outline'

interface CartModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCheckout: () => void
}

export function CartModal({ open, onOpenChange, onCheckout }: CartModalProps) {
  const { state, removeFromCart, updateCartItem, clearCart } = useCustomer()
  const [editingItem, setEditingItem] = useState<{ index: number; item: CartItem } | null>(null)

  const handleQuantityChange = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(index)
    } else {
      const item = state.cart[index]
      updateCartItem(index, newQuantity, item.selectedOptions, item.specialInstructions)
    }
  }

  const handleRemoveItem = (index: number) => {
    removeFromCart(index)
  }

  const handleEditItem = (index: number) => {
    setEditingItem({ index, item: state.cart[index] })
  }

  const handleUpdateItem = () => {
    if (!editingItem) return
    
    const { index, item } = editingItem
    updateCartItem(index, item.quantity, item.selectedOptions, item.specialInstructions)
    setEditingItem(null)
  }

  const renderCartItem = (item: CartItem, index: number) => (
    <Card key={index} className="mb-3">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">{item.menuItem.name}</h4>
            
            {/* Selected Options */}
            {item.selectedOptions.length > 0 && (
              <div className="mt-1 space-y-1">
                {item.selectedOptions.map((option, optIndex) => (
                  <p key={optIndex} className="text-sm text-gray-600">
                    {option.variationName}: {option.optionName}
                    {option.priceAdjustment !== 0 && (
                      <span className="ml-1">
                        ({option.priceAdjustment > 0 ? '+' : ''}{formatPrice(option.priceAdjustment)})
                      </span>
                    )}
                  </p>
                ))}
              </div>
            )}

            {/* Special Instructions */}
            {item.specialInstructions && (
              <p className="text-sm text-gray-600 mt-1 italic">
                Note: {item.specialInstructions}
              </p>
            )}

            {/* Quantity Controls */}
            <div className="flex items-center mt-3 space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuantityChange(index, item.quantity - 1)}
              >
                <MinusIcon className="w-4 h-4" />
              </Button>
              <span className="font-medium">{item.quantity}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuantityChange(index, item.quantity + 1)}
              >
                <PlusIcon className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveItem(index)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <TrashIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="ml-4 text-right">
            <p className="font-semibold text-gray-900">
              {formatPrice(item.totalPrice)}
            </p>
            <p className="text-sm text-gray-600">
              {formatPrice(item.totalPrice / item.quantity)} each
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <ShoppingBagIcon className="w-5 h-5 mr-2" />
            Your Order ({state.cart.length} items)
          </DialogTitle>
          <DialogClose />
        </DialogHeader>

        <div className="space-y-4">
          {state.cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBagIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">Your cart is empty</p>
              <p className="text-sm text-gray-500 mt-1">Add items from the menu to get started</p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {state.cart.map((item, index) => renderCartItem(item, index))}
              </div>

              {/* Order Summary */}
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-orange-600">
                      {formatPrice(state.orderTotal)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {state.cart.reduce((sum, item) => sum + item.quantity, 0)} items
                  </p>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t">
                <Button
                  onClick={onCheckout}
                  className="w-full"
                  size="lg"
                >
                  Proceed to Checkout
                </Button>
                
                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    className="flex-1"
                  >
                    Continue Shopping
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={clearCart}
                    className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Clear Cart
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}