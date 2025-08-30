'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { CustomerProvider, useCustomer } from '@/contexts/CustomerContext'
import { useRestaurant, useMenu } from '@/hooks/useApi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { CartModal } from '@/components/customer/CartModal'
import { formatPrice } from '@/lib/utils'
import { MenuItem, MenuItemVariation, SelectedOption } from '@/lib/types'
import { ShoppingCartIcon, PlusIcon, MinusIcon, ClockIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/24/solid'

interface MenuPageProps {
  params: {
    restaurantId: string
    tableNumber: string
  }
}

function MenuPageContent() {
  const params = useParams()
  const router = useRouter()
  const restaurantId = params.restaurantId as string
  const tableNumber = params.tableNumber as string
  
  const { restaurant, loading: restaurantLoading, error: restaurantError } = useRestaurant(restaurantId)
  const { categories, loading: menuLoading, error: menuError } = useMenu(restaurantId)
  const { state, dispatch, addToCart } = useCustomer()
  
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([])
  const [quantity, setQuantity] = useState(1)
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    dispatch({ type: 'SET_RESTAURANT', payload: restaurantId })
    dispatch({ type: 'SET_TABLE', payload: tableNumber })
  }, [restaurantId, tableNumber, dispatch])

  const handleItemClick = (item: MenuItem) => {
    setSelectedItem(item)
    setSelectedOptions([])
    setQuantity(1)
    setSpecialInstructions('')
  }

  const handleVariationChange = (variation: MenuItemVariation, optionId: string) => {
    const option = variation.options.find(opt => opt.id === optionId)
    if (!option) return

    const newSelectedOptions = selectedOptions.filter(
      selected => selected.variationId !== variation.id
    )

    newSelectedOptions.push({
      variationId: variation.id,
      optionId: option.id,
      variationName: variation.name,
      optionName: option.name,
      priceAdjustment: option.priceAdjustment,
    })

    setSelectedOptions(newSelectedOptions)
  }

  const calculateItemTotal = () => {
    if (!selectedItem) return 0
    const basePrice = selectedItem.price
    const optionsPrice = selectedOptions.reduce((sum, option) => sum + option.priceAdjustment, 0)
    return (basePrice + optionsPrice) * quantity
  }

  const handleAddToCart = () => {
    if (!selectedItem) return

    // Check if all required variations are selected
    const requiredVariations = selectedItem.variations?.filter(v => v.isRequired) || []
    const selectedVariationIds = selectedOptions.map(s => s.variationId)
    const missingRequired = requiredVariations.filter(v => !selectedVariationIds.includes(v.id))

    if (missingRequired.length > 0) {
      alert('Please select all required options')
      return
    }

    addToCart(selectedItem, quantity, selectedOptions, specialInstructions)
    setSelectedItem(null)
  }

  const handleCheckout = () => {
    setShowCart(false)
    router.push(`/checkout/${restaurantId}/${tableNumber}`)
  }

  const getDietaryBadges = (item: MenuItem) => {
    if (!item.dietaryInfo || item.dietaryInfo.length === 0) return null
    
    return (
      <div className="flex flex-wrap gap-1 mt-2">
        {item.dietaryInfo.map((info) => (
          <Badge
            key={info}
            variant="success"
            className="text-xs"
          >
            {info.replace('_', ' ')}
          </Badge>
        ))}
      </div>
    )
  }

  if (restaurantLoading || menuLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading menu...</p>
        </div>
      </div>
    )
  }

  if (restaurantError || menuError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Not Found</h1>
          <p className="text-gray-600">Sorry, we couldn't find this restaurant or menu.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{restaurant?.name}</h1>
              <p className="text-sm text-gray-600">Table {tableNumber}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowCart(true)}
              className="relative"
            >
              <ShoppingCartIcon className="w-5 h-5 mr-2" />
              Cart
              {state.cart.length > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {state.cart.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Menu Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {categories.map((category) => (
          <div key={category.id} className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {category.name}
            </h2>
            {category.description && (
              <p className="text-gray-600 mb-4">{category.description}</p>
            )}
            
            <div className="space-y-4">
              {category.items?.map((item) => (
                <Card
                  key={item.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleItemClick(item)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        {item.description && (
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                        )}
                        {getDietaryBadges(item)}
                        {item.preparationTime && (
                          <div className="flex items-center mt-2 text-sm text-gray-500">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            {item.preparationTime} min
                          </div>
                        )}
                      </div>
                      <div className="ml-4 text-right">
                        <p className="font-semibold text-gray-900">
                          {formatPrice(item.price)}
                        </p>
                        {!item.isAvailable && (
                          <Badge variant="destructive" className="mt-1">
                            Unavailable
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Item Details Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>{selectedItem?.name}</DialogTitle>
            <DialogClose />
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-4">
              {selectedItem.description && (
                <p className="text-gray-600">{selectedItem.description}</p>
              )}

              {/* Variations */}
              {selectedItem.variations?.map((variation) => (
                <div key={variation.id} className="space-y-2">
                  <h4 className="font-medium">
                    {variation.name}
                    {variation.isRequired && <span className="text-red-500"> *</span>}
                  </h4>
                  <div className="space-y-2">
                    {variation.options.map((option) => (
                      <label
                        key={option.id}
                        className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-50"
                      >
                        <div className="flex items-center">
                          <input
                            type="radio"
                            name={variation.id}
                            value={option.id}
                            onChange={() => handleVariationChange(variation, option.id)}
                            className="mr-3"
                            defaultChecked={option.isDefault}
                          />
                          <span>{option.name}</span>
                        </div>
                        {option.priceAdjustment !== 0 && (
                          <span className="text-sm text-gray-600">
                            {option.priceAdjustment > 0 ? '+' : ''}
                            {formatPrice(option.priceAdjustment)}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              {/* Quantity */}
              <div className="flex items-center justify-between">
                <span className="font-medium">Quantity</span>
                <div className="flex items-center space-x-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <MinusIcon className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <PlusIcon className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Special Instructions (Optional)
                </label>
                <Input
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Any special requests..."
                />
              </div>

              {/* Total and Add to Cart */}
              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-lg font-semibold">
                  Total: {formatPrice(calculateItemTotal())}
                </span>
                <Button onClick={handleAddToCart}>
                  Add to Cart
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart Modal */}
      <CartModal
        open={showCart}
        onOpenChange={setShowCart}
        onCheckout={handleCheckout}
      />
    </div>
  )
}

export default function MenuPage() {
  return (
    <CustomerProvider>
      <MenuPageContent />
    </CustomerProvider>
  )
}