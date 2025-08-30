'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  ClockIcon, 
  StarIcon,
  ReceiptPercentIcon,
  MapPinIcon,
  CalendarIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'

interface OrderHistoryItem {
  id: string
  restaurantId: string
  customerName: string | null
  customerPhone: string | null
  status: string
  paymentStatus: string
  totalAmount: number
  createdAt: string
  completedAt: string | null
  restaurant: {
    id: string
    name: string
    logo: string | null
    address: string
  }
  table: {
    id: string
    number: string
  }
  items: Array<{
    id: string
    quantity: number
    unitPrice: number
    totalPrice: number
    menuItem: {
      id: string
      name: string
      image: string | null
    }
    selectedOptions: Array<{
      variationName: string
      optionName: string
    }>
  }>
  feedback: {
    id: string
    rating: number
    comment: string | null
    createdAt: string
  } | null
}

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PREPARING: 'bg-orange-100 text-orange-800',
  READY: 'bg-green-100 text-green-800',
  SERVED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

const paymentStatusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

function OrderHistoryContent() {
  const [orders, setOrders] = useState<OrderHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({
    customerPhone: '',
    customerName: '',
    restaurantId: '',
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })

  const searchParams = useSearchParams()

  useEffect(() => {
    // Pre-fill form from URL params
    const phone = searchParams.get('phone')
    const name = searchParams.get('name')
    const restaurantId = searchParams.get('restaurantId')
    
    if (phone || name || restaurantId) {
      setSearchForm({
        customerPhone: phone || '',
        customerName: name || '',
        restaurantId: restaurantId || '',
      })
      
      // Auto-search if params provided
      searchOrders({
        customerPhone: phone || '',
        customerName: name || '',
        restaurantId: restaurantId || '',
      })
    }
  }, [searchParams])

  const searchOrders = async (formData = searchForm, page = 1) => {
    if (!formData.customerPhone && !formData.customerName) {
      alert('Please provide either a phone number or name to search')
      return
    }

    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
        ...(formData.customerPhone && { customerPhone: formData.customerPhone }),
        ...(formData.customerName && { customerName: formData.customerName }),
        ...(formData.restaurantId && { restaurantId: formData.restaurantId }),
      })

      const response = await fetch(`/api/customers/orders?${params}`)
      const result = await response.json()

      if (result.success) {
        setOrders(result.data)
        setPagination(result.pagination)
      } else {
        alert(result.error || 'Failed to fetch order history')
        setOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      alert('Failed to fetch order history')
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    searchOrders(searchForm, 1)
  }

  const handlePageChange = (newPage: number) => {
    searchOrders(searchForm, newPage)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          star <= rating ? (
            <StarSolidIcon key={star} className="h-4 w-4 text-yellow-400" />
          ) : (
            <StarIcon key={star} className="h-4 w-4 text-gray-300" />
          )
        ))}
        <span className="text-sm text-gray-600 ml-1">{rating}/5</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Order History
          </h1>
          <p className="text-gray-600">
            Search and view your past orders
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MagnifyingGlassIcon className="h-5 w-5" />
              <span>Search Your Orders</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    value={searchForm.customerPhone}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                    placeholder="+1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerName">Name</Label>
                  <Input
                    id="customerName"
                    type="text"
                    value={searchForm.customerName}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, customerName: e.target.value }))}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="restaurantId">Restaurant ID (Optional)</Label>
                  <Input
                    id="restaurantId"
                    type="text"
                    value={searchForm.restaurantId}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, restaurantId: e.target.value }))}
                    placeholder="Filter by restaurant"
                  />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full md:w-auto">
                {loading ? 'Searching...' : 'Search Orders'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Orders List */}
        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="bg-gray-50">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                      <CardTitle className="text-lg">{order.restaurant.name}</CardTitle>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center space-x-1">
                          <CalendarIcon className="h-4 w-4" />
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPinIcon className="h-4 w-4" />
                          <span>Table {order.table.number}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <ReceiptPercentIcon className="h-4 w-4" />
                          <span>${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col md:items-end space-y-2 mt-4 md:mt-0">
                      <div className="flex space-x-2">
                        <Badge className={statusColors[order.status as keyof typeof statusColors]}>
                          {order.status}
                        </Badge>
                        <Badge className={paymentStatusColors[order.paymentStatus as keyof typeof paymentStatusColors]}>
                          {order.paymentStatus}
                        </Badge>
                      </div>
                      {order.feedback && (
                        <div className="text-sm">
                          {renderStars(order.feedback.rating)}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  {/* Order Items */}
                  <div className="space-y-3 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.menuItem.name}</h4>
                          {item.selectedOptions.length > 0 && (
                            <p className="text-sm text-gray-600">
                              {item.selectedOptions.map(opt => `${opt.variationName}: ${opt.optionName}`).join(', ')}
                            </p>
                          )}
                          <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${item.totalPrice.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">${item.unitPrice.toFixed(2)} each</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Feedback Section */}
                  {order.feedback ? (
                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-2">Your Feedback</h4>
                      {renderStars(order.feedback.rating)}
                      {order.feedback.comment && (
                        <p className="text-sm text-gray-600 mt-2">{order.feedback.comment}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Left on {formatDate(order.feedback.createdAt)}
                      </p>
                    </div>
                  ) : order.status === 'SERVED' && (
                    <div className="border-t pt-4">
                      <Link href={`/feedback/${order.restaurantId}?orderId=${order.id}`}>
                        <Button variant="outline" size="sm">
                          Leave Feedback
                        </Button>
                      </Link>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-2 mt-4">
                    <Link href={`/order/${order.id}`}>
                      <Button variant="outline" size="sm">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center space-x-2 mt-8">
                <Button
                  variant="outline"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 py-2 text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        ) : !loading && (
          <Card>
            <CardContent className="text-center py-12">
              <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">
                {searchForm.customerPhone || searchForm.customerName 
                  ? "No orders found for the provided information. Please check your phone number or name and try again."
                  : "Enter your phone number or name to search for your order history."
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function OrderHistoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <OrderHistoryContent />
    </Suspense>
  )
}