'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  FireIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'

interface KitchenOrder {
  id: string
  tableNumber: string
  customerName: string | null
  status: 'CONFIRMED' | 'PREPARING' | 'READY'
  priority: 'NORMAL' | 'HIGH' | 'URGENT'
  orderTime: string
  estimatedTime: number // minutes
  items: Array<{
    id: string
    name: string
    quantity: number
    selectedOptions: Array<{
      variationName: string
      optionName: string
    }>
    specialInstructions: string | null
    preparationTime: number // minutes
    category: string
  }>
}

const priorityColors = {
  NORMAL: 'bg-green-100 text-green-800',
  HIGH: 'bg-yellow-100 text-yellow-800',
  URGENT: 'bg-red-100 text-red-800',
}

const statusColors = {
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PREPARING: 'bg-orange-100 text-orange-800',
  READY: 'bg-green-100 text-green-800',
}

export default function KitchenDisplayPage() {
  const [orders, setOrders] = useState<KitchenOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    fetchKitchenOrders()
    
    // Real-time updates every 5 seconds
    const orderInterval = setInterval(fetchKitchenOrders, 5000)
    
    // Update current time every second
    const timeInterval = setInterval(() => setCurrentTime(new Date()), 1000)
    
    return () => {
      clearInterval(orderInterval)
      clearInterval(timeInterval)
    }
  }, [])

  const fetchKitchenOrders = async () => {
    try {
      // Mock data for kitchen orders
      const mockOrders: KitchenOrder[] = [
        {
          id: '1',
          tableNumber: '5',
          customerName: 'John Doe',
          status: 'PREPARING',
          priority: 'HIGH',
          orderTime: new Date(Date.now() - 15 * 60000).toISOString(),
          estimatedTime: 20,
          items: [
            {
              id: '1',
              name: 'Grilled Salmon',
              quantity: 1,
              selectedOptions: [{ variationName: 'Preparation', optionName: 'Well Done' }],
              specialInstructions: 'No garlic',
              preparationTime: 18,
              category: 'Main Course',
            },
            {
              id: '2',
              name: 'Caesar Salad',
              quantity: 1,
              selectedOptions: [{ variationName: 'Protein', optionName: 'Grilled Chicken' }],
              specialInstructions: 'Extra dressing',
              preparationTime: 8,
              category: 'Appetizer',
            },
          ],
        },
        {
          id: '2',
          tableNumber: '12',
          customerName: 'Jane Smith',
          status: 'CONFIRMED',
          priority: 'URGENT',
          orderTime: new Date(Date.now() - 25 * 60000).toISOString(),
          estimatedTime: 15,
          items: [
            {
              id: '3',
              name: 'Ribeye Steak',
              quantity: 1,
              selectedOptions: [{ variationName: 'Doneness', optionName: 'Medium Rare' }],
              specialInstructions: 'Extra sauce on the side',
              preparationTime: 25,
              category: 'Main Course',
            },
          ],
        },
        {
          id: '3',
          tableNumber: '8',
          customerName: null,
          status: 'CONFIRMED',
          priority: 'NORMAL',
          orderTime: new Date(Date.now() - 5 * 60000).toISOString(),
          estimatedTime: 12,
          items: [
            {
              id: '4',
              name: 'Margherita Pizza',
              quantity: 2,
              selectedOptions: [{ variationName: 'Size', optionName: 'Large' }],
              specialInstructions: null,
              preparationTime: 12,
              category: 'Main Course',
            },
            {
              id: '5',
              name: 'Garlic Bread',
              quantity: 1,
              selectedOptions: [],
              specialInstructions: null,
              preparationTime: 5,
              category: 'Appetizer',
            },
          ],
        },
      ]
      setOrders(mockOrders)
    } catch (error) {
      console.error('Error fetching kitchen orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: 'PREPARING' | 'READY') => {
    try {
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ))
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  const getElapsedTime = (orderTime: string) => {
    const elapsed = Math.floor((currentTime.getTime() - new Date(orderTime).getTime()) / 60000)
    return elapsed
  }

  const getTimeDisplay = (orderTime: string, estimatedTime: number) => {
    const elapsed = getElapsedTime(orderTime)
    const remaining = estimatedTime - elapsed
    
    if (remaining > 0) {
      return `${remaining}m remaining`
    } else {
      const overdue = Math.abs(remaining)
      return `${overdue}m overdue`
    }
  }

  const isOverdue = (orderTime: string, estimatedTime: number) => {
    const elapsed = getElapsedTime(orderTime)
    return elapsed > estimatedTime
  }

  const sortedOrders = orders.sort((a, b) => {
    // Sort by priority first, then by order time
    const priorityOrder = { URGENT: 3, HIGH: 2, NORMAL: 1 }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    }
    return new Date(a.orderTime).getTime() - new Date(b.orderTime).getTime()
  })

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <div className="text-2xl font-bold">{orders.filter(o => o.status === 'CONFIRMED').length}</div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <FireIcon className="h-8 w-8 text-orange-600 mr-3" />
              <div>
                <div className="text-2xl font-bold">{orders.filter(o => o.status === 'PREPARING').length}</div>
                <div className="text-sm text-gray-600">Preparing</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircleIcon className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <div className="text-2xl font-bold">{orders.filter(o => o.status === 'READY').length}</div>
                <div className="text-sm text-gray-600">Ready</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-8 w-8 text-red-600 mr-3" />
              <div>
                <div className="text-2xl font-bold">
                  {orders.filter(o => isOverdue(o.orderTime, o.estimatedTime)).length}
                </div>
                <div className="text-sm text-gray-600">Overdue</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Refresh button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Active Orders</h2>
        <Button onClick={fetchKitchenOrders} variant="outline">
          <ArrowPathIcon className="h-4 w-4 mr-2" />
          Refresh ({currentTime.toLocaleTimeString()})
        </Button>
      </div>

      {/* Kitchen Orders Grid */}
      {sortedOrders.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No active orders</h3>
            <p className="text-gray-600">All orders have been completed or there are no new orders.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedOrders.map((order) => {
            const overdue = isOverdue(order.orderTime, order.estimatedTime)
            
            return (
              <Card 
                key={order.id} 
                className={`relative ${overdue ? 'ring-2 ring-red-400 bg-red-50' : ''} ${
                  order.priority === 'URGENT' ? 'ring-2 ring-orange-400' : ''
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Table {order.tableNumber}</CardTitle>
                    <div className="flex space-x-2">
                      <Badge className={priorityColors[order.priority]}>
                        {order.priority}
                      </Badge>
                      <Badge className={statusColors[order.status]}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {order.customerName || 'Guest'} • Order #{order.id}
                    </span>
                    <span className={`font-medium ${overdue ? 'text-red-600' : 'text-gray-600'}`}>
                      {getTimeDisplay(order.orderTime, order.estimatedTime)}
                    </span>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Order Items */}
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {item.preparationTime}m
                          </span>
                        </div>
                        
                        {item.selectedOptions.length > 0 && (
                          <div className="text-sm text-gray-600 mb-1">
                            {item.selectedOptions.map(opt => `${opt.variationName}: ${opt.optionName}`).join(', ')}
                          </div>
                        )}
                        
                        {item.specialInstructions && (
                          <div className="text-sm text-orange-600 font-medium">
                            ⚠️ {item.specialInstructions}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    {order.status === 'CONFIRMED' && (
                      <Button
                        onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                        className="flex-1"
                      >
                        <FireIcon className="h-4 w-4 mr-2" />
                        Start Cooking
                      </Button>
                    )}
                    
                    {order.status === 'PREPARING' && (
                      <Button
                        onClick={() => updateOrderStatus(order.id, 'READY')}
                        className="flex-1"
                        variant="outline"
                      >
                        <CheckCircleIcon className="h-4 w-4 mr-2" />
                        Mark Ready
                      </Button>
                    )}
                    
                    {order.status === 'READY' && (
                      <div className="flex-1 text-center py-2 text-green-600 font-medium">
                        ✓ Ready for Pickup
                      </div>
                    )}
                  </div>
                  
                  {/* Timer indicator */}
                  <div className="text-center text-xs text-gray-500">
                    Ordered {getElapsedTime(order.orderTime)} minutes ago
                  </div>
                </CardContent>
                
                {/* Urgency indicators */}
                {overdue && (
                  <div className="absolute top-2 right-2">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-500 animate-pulse" />
                  </div>
                )}
                
                {order.priority === 'URGENT' && !overdue && (
                  <div className="absolute top-2 right-2">
                    <FireIcon className="h-5 w-5 text-orange-500" />
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}