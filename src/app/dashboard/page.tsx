'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ClipboardDocumentListIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline'

interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  activeOrders: number
  averageOrderTime: number
  dailyOrders: number
  dailyRevenue: number
  ordersTrend: number
  revenueTrend: number
}

interface RecentOrder {
  id: string
  customerName: string | null
  tableNumber: string
  status: string
  totalAmount: number
  createdAt: string
  items: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000) // Update every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      // For now, we'll use mock data
      // In a real app, this would fetch from API endpoints
      setStats({
        totalOrders: 142,
        totalRevenue: 3420.50,
        activeOrders: 8,
        averageOrderTime: 18,
        dailyOrders: 25,
        dailyRevenue: 650.75,
        ordersTrend: 12.5,
        revenueTrend: 8.3,
      })

      setRecentOrders([
        {
          id: '1',
          customerName: 'John Doe',
          tableNumber: '5',
          status: 'PREPARING',
          totalAmount: 45.50,
          createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
          items: 3,
        },
        {
          id: '2',
          customerName: 'Jane Smith',
          tableNumber: '12',
          status: 'READY',
          totalAmount: 32.25,
          createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
          items: 2,
        },
        {
          id: '3',
          customerName: null,
          tableNumber: '8',
          status: 'CONFIRMED',
          totalAmount: 67.00,
          createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
          items: 4,
        },
      ])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800'
      case 'PREPARING':
        return 'bg-orange-100 text-orange-800'
      case 'READY':
        return 'bg-green-100 text-green-800'
      case 'SERVED':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatTime = (isoString: string) => {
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
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClipboardDocumentListIcon className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Orders Today</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">{stats?.dailyOrders}</div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                      <ArrowUpIcon className="h-4 w-4 flex-shrink-0 self-center" />
                      <span className="sr-only">Increased by</span>
                      {stats?.ordersTrend}%
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Revenue Today</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">${stats?.dailyRevenue}</div>
                    <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                      <ArrowUpIcon className="h-4 w-4 flex-shrink-0 self-center" />
                      <span className="sr-only">Increased by</span>
                      {stats?.revenueTrend}%
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserGroupIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active Orders</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats?.activeOrders}</dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Avg. Order Time</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats?.averageOrderTime}m</dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Frequently used actions for restaurant management</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Link href="/dashboard/orders">
                <Button className="w-full" variant="outline">
                  <ClipboardDocumentListIcon className="h-4 w-4 mr-2" />
                  View Orders
                </Button>
              </Link>
              <Link href="/dashboard/kitchen">
                <Button className="w-full" variant="outline">
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  Kitchen Display
                </Button>
              </Link>
              <Link href="/dashboard/menu">
                <Button className="w-full" variant="outline">
                  <ClipboardDocumentListIcon className="h-4 w-4 mr-2" />
                  Manage Menu
                </Button>
              </Link>
              <Link href="/dashboard/tables">
                <Button className="w-full" variant="outline">
                  <ClipboardDocumentListIcon className="h-4 w-4 mr-2" />
                  Manage Tables
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <Link href="/dashboard/orders">
                <Button variant="outline" size="sm">
                  <EyeIcon className="h-4 w-4 mr-2" />
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">
                        Table {order.tableNumber}
                      </span>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {order.customerName || 'Guest'} • {order.items} items • {formatTime(order.createdAt)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">${order.totalAmount}</div>
                    <Link href={`/dashboard/orders/${order.id}`}>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Section */}
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-orange-600 mr-2" />
            <CardTitle className="text-orange-900">Attention Required</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-orange-800">
              • 3 orders have been waiting for more than 20 minutes
            </p>
            <p className="text-sm text-orange-800">
              • Table 7's QR code needs regeneration
            </p>
            <p className="text-sm text-orange-800">
              • Menu item "Signature Burger" is running low on ingredients
            </p>
          </div>
          <div className="mt-4">
            <Link href="/dashboard/orders?filter=delayed">
              <Button variant="outline" size="sm">
                Review Delayed Orders
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}