'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ClockIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline'

interface Order {
  id: string
  customerName: string | null
  customerPhone: string | null
  tableNumber: string
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED'
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
  totalAmount: number
  createdAt: string
  estimatedCompletionTime: string | null
  items: Array<{
    id: string
    quantity: number
    menuItem: {
      name: string
    }
    selectedOptions: Array<{
      variationName: string
      optionName: string
    }>
    specialInstructions: string | null
  }>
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

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [paymentFilter, setPaymentFilter] = useState('ALL')

  useEffect(() => {
    fetchOrders()
    // Set up real-time updates
    const interval = setInterval(fetchOrders, 10000) // Update every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchOrders = async () => {
    try {
      // Mock data for now
      const mockOrders: Order[] = [
        {
          id: '1',
          customerName: 'John Doe',
          customerPhone: '+1234567890',
          tableNumber: '5',
          status: 'PREPARING',
          paymentStatus: 'PAID',
          totalAmount: 45.50,
          createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
          estimatedCompletionTime: new Date(Date.now() + 10 * 60000).toISOString(),
          items: [
            {
              id: '1',
              quantity: 1,
              menuItem: { name: 'Grilled Chicken Sandwich' },
              selectedOptions: [{ variationName: 'Size', optionName: 'Large' }],
              specialInstructions: 'No pickles',
            },
            {
              id: '2',
              quantity: 2,
              menuItem: { name: 'French Fries' },
              selectedOptions: [],
              specialInstructions: null,
            },
          ],
        },
        {
          id: '2',
          customerName: 'Jane Smith',
          customerPhone: '+1987654321',
          tableNumber: '12',
          status: 'READY',
          paymentStatus: 'PAID',
          totalAmount: 32.25,
          createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
          estimatedCompletionTime: new Date(Date.now() - 5 * 60000).toISOString(),
          items: [
            {
              id: '3',
              quantity: 1,
              menuItem: { name: 'Caesar Salad' },
              selectedOptions: [{ variationName: 'Protein', optionName: 'Grilled Chicken' }],
              specialInstructions: 'Extra dressing',
            },
          ],
        },
        {
          id: '3',
          customerName: null,
          customerPhone: null,
          tableNumber: '8',
          status: 'PENDING',
          paymentStatus: 'PENDING',
          totalAmount: 67.00,
          createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
          estimatedCompletionTime: null,
          items: [
            {
              id: '4',
              quantity: 1,
              menuItem: { name: 'Ribeye Steak' },
              selectedOptions: [{ variationName: 'Doneness', optionName: 'Medium Rare' }],
              specialInstructions: 'Extra sauce on the side',
            },
          ],
        },
      ]
      setOrders(mockOrders)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      // API call would go here
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus as any } : order
      ))
    } catch (error) {
      console.error('Error updating order status:', error)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.tableNumber.includes(searchTerm) ||
      order.id.includes(searchTerm)
    
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter
    const matchesPayment = paymentFilter === 'ALL' || order.paymentStatus === paymentFilter

    return matchesSearch && matchesStatus && matchesPayment
  })

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleString()
  }

  const getTimeFromNow = (isoString: string) => {
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours}h ${diffMins % 60}m ago`
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Order Management</CardTitle>
          <CardDescription>View and manage all restaurant orders</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search Orders</Label>
              <div className="relative">
                <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Table, customer, order ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status-filter">Order Status</Label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PREPARING">Preparing</option>
                <option value="READY">Ready</option>
                <option value="SERVED">Served</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="payment-filter">Payment Status</Label>
              <select
                id="payment-filter"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="ALL">All Payments</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="FAILED">Failed</option>
                <option value="REFUNDED">Refunded</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <Button onClick={fetchOrders} variant="outline" className="w-full">
                <ArrowPathIcon className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'ALL' || paymentFilter !== 'ALL'
                  ? 'Try adjusting your filters to see more orders.'
                  : 'Orders will appear here when customers place them.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <h3 className="text-lg font-semibold">
                        Order #{order.id}
                      </h3>
                      <Badge className={statusColors[order.status]}>
                        {order.status}
                      </Badge>
                      <Badge className={paymentStatusColors[order.paymentStatus]}>
                        {order.paymentStatus}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Table:</span> {order.tableNumber}
                      </div>
                      <div>
                        <span className="font-medium">Customer:</span> {order.customerName || 'Guest'}
                      </div>
                      <div>
                        <span className="font-medium">Time:</span> {getTimeFromNow(order.createdAt)}
                      </div>
                    </div>
                    
                    {/* Order Items */}
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Items:</h4>
                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-start bg-gray-50 p-3 rounded">
                            <div className="flex-1">
                              <span className="font-medium">{item.quantity}x {item.menuItem.name}</span>
                              {item.selectedOptions.length > 0 && (
                                <p className="text-sm text-gray-600">
                                  {item.selectedOptions.map(opt => `${opt.variationName}: ${opt.optionName}`).join(', ')}
                                </p>
                              )}
                              {item.specialInstructions && (
                                <p className="text-sm text-orange-600 italic">
                                  Note: {item.specialInstructions}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-6 flex flex-col items-end space-y-2">
                    <div className="text-right">
                      <div className="text-2xl font-bold">${order.totalAmount.toFixed(2)}</div>
                      {order.estimatedCompletionTime && (
                        <div className="text-sm text-gray-500">
                          ETA: {formatTime(order.estimatedCompletionTime)}
                        </div>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-col space-y-2">
                      <Link href={`/dashboard/orders/${order.id}`}>
                        <Button variant="outline" size="sm" className="w-full">
                          <EyeIcon className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                      
                      {order.status === 'PENDING' && (
                        <Button
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'CONFIRMED')}
                          className="w-full"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Confirm
                        </Button>
                      )}
                      
                      {order.status === 'CONFIRMED' && (
                        <Button
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                          className="w-full"
                        >
                          <ClockIcon className="h-4 w-4 mr-2" />
                          Start Preparing
                        </Button>
                      )}
                      
                      {order.status === 'PREPARING' && (
                        <Button
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'READY')}
                          className="w-full"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Mark Ready
                        </Button>
                      )}
                      
                      {order.status === 'READY' && (
                        <Button
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'SERVED')}
                          className="w-full"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Mark Served
                        </Button>
                      )}
                      
                      {['PENDING', 'CONFIRMED', 'PREPARING'].includes(order.status) && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                          className="w-full"
                        >
                          <XCircleIcon className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                      )}
                      
                      <Button variant="outline" size="sm" className="w-full">
                        <PrinterIcon className="h-4 w-4 mr-2" />
                        Print
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}