'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CalendarIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline'

interface AnalyticsData {
  overview: {
    totalRevenue: number
    totalOrders: number
    averageOrderValue: number
    totalCustomers: number
    revenueGrowth: number
    ordersGrowth: number
    customersGrowth: number
  }
  dailyStats: Array<{
    date: string
    revenue: number
    orders: number
    customers: number
  }>
  popularItems: Array<{
    name: string
    quantity: number
    revenue: number
    rank: number
  }>
  hourlyOrders: Array<{
    hour: number
    orders: number
  }>
  paymentMethods: Array<{
    method: string
    count: number
    percentage: number
  }>
  averageRatings: {
    overall: number
    food: number
    service: number
    speed: number
    value: number
    totalReviews: number
  }
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('7d') // 7d, 30d, 90d
  const [selectedChart, setSelectedChart] = useState('revenue') // revenue, orders, customers

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    setLoading(true)
    try {
      // Mock analytics data
      const mockData: AnalyticsData = {
        overview: {
          totalRevenue: 15420.50,
          totalOrders: 342,
          averageOrderValue: 45.12,
          totalCustomers: 234,
          revenueGrowth: 12.5,
          ordersGrowth: 8.3,
          customersGrowth: 15.2,
        },
        dailyStats: [
          { date: '2024-01-01', revenue: 2200, orders: 48, customers: 35 },
          { date: '2024-01-02', revenue: 1800, orders: 42, customers: 31 },
          { date: '2024-01-03', revenue: 2400, orders: 52, customers: 38 },
          { date: '2024-01-04', revenue: 2100, orders: 46, customers: 33 },
          { date: '2024-01-05', revenue: 2600, orders: 58, customers: 42 },
          { date: '2024-01-06', revenue: 2300, orders: 50, customers: 36 },
          { date: '2024-01-07', revenue: 2000, orders: 44, customers: 32 },
        ],
        popularItems: [
          { name: 'Grilled Salmon', quantity: 45, revenue: 1125.00, rank: 1 },
          { name: 'Caesar Salad', quantity: 38, revenue: 494.00, rank: 2 },
          { name: 'Ribeye Steak', quantity: 32, revenue: 960.00, rank: 3 },
          { name: 'Margherita Pizza', quantity: 28, revenue: 420.00, rank: 4 },
          { name: 'Buffalo Wings', quantity: 25, revenue: 375.00, rank: 5 },
        ],
        hourlyOrders: [
          { hour: 11, orders: 5 },
          { hour: 12, orders: 15 },
          { hour: 13, orders: 22 },
          { hour: 14, orders: 18 },
          { hour: 15, orders: 8 },
          { hour: 16, orders: 6 },
          { hour: 17, orders: 12 },
          { hour: 18, orders: 25 },
          { hour: 19, orders: 35 },
          { hour: 20, orders: 28 },
          { hour: 21, orders: 15 },
          { hour: 22, orders: 8 },
        ],
        paymentMethods: [
          { method: 'Card', count: 205, percentage: 60 },
          { method: 'Cash', count: 102, percentage: 30 },
          { method: 'Digital Wallet', count: 35, percentage: 10 },
        ],
        averageRatings: {
          overall: 4.3,
          food: 4.5,
          service: 4.2,
          speed: 4.1,
          value: 4.4,
          totalReviews: 156,
        },
      }
      setAnalyticsData(mockData)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const renderTrend = (value: number) => {
    const isPositive = value >= 0
    return (
      <div className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? (
          <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
        ) : (
          <ArrowTrendingDownIcon className="h-4 w-4 mr-1" />
        )}
        {Math.abs(value)}%
      </div>
    )
  }

  const renderChart = () => {
    if (!analyticsData) return null

    const data = analyticsData.dailyStats
    const maxValue = Math.max(...data.map(d => {
      switch (selectedChart) {
        case 'revenue': return d.revenue
        case 'orders': return d.orders
        case 'customers': return d.customers
        default: return d.revenue
      }
    }))

    return (
      <div className="h-64 flex items-end justify-between space-x-2 mt-4">
        {data.map((day, index) => {
          const value = selectedChart === 'revenue' ? day.revenue : 
                      selectedChart === 'orders' ? day.orders : day.customers
          const height = (value / maxValue) * 100
          
          return (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div
                className="bg-orange-500 rounded-t w-full min-h-[4px] transition-all duration-300"
                style={{ height: `${height}%` }}
              />
              <div className="text-xs text-gray-500 mt-2 text-center">
                {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className="text-xs font-medium text-center">
                {selectedChart === 'revenue' ? `$${value}` : value}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!analyticsData) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-600">Track your restaurant's performance and insights</p>
        </div>
        <div className="flex space-x-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button variant="outline">
            <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold">${analyticsData.overview.totalRevenue.toLocaleString()}</p>
              </div>
              <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2">
              {renderTrend(analyticsData.overview.revenueGrowth)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold">{analyticsData.overview.totalOrders}</p>
              </div>
              <ChartBarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2">
              {renderTrend(analyticsData.overview.ordersGrowth)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Order Value</p>
                <p className="text-2xl font-bold">${analyticsData.overview.averageOrderValue}</p>
              </div>
              <CurrencyDollarIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2">
              <span className="text-sm text-gray-500">Per order</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold">{analyticsData.overview.totalCustomers}</p>
              </div>
              <UserGroupIcon className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2">
              {renderTrend(analyticsData.overview.customersGrowth)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue/Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Trends</CardTitle>
            <CardDescription>Daily performance over the selected period</CardDescription>
            <div className="flex space-x-2 mt-4">
              <Button
                variant={selectedChart === 'revenue' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('revenue')}
              >
                Revenue
              </Button>
              <Button
                variant={selectedChart === 'orders' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('orders')}
              >
                Orders
              </Button>
              <Button
                variant={selectedChart === 'customers' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedChart('customers')}
              >
                Customers
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {renderChart()}
          </CardContent>
        </Card>

        {/* Popular Items */}
        <Card>
          <CardHeader>
            <CardTitle>Popular Menu Items</CardTitle>
            <CardDescription>Best-selling items by quantity and revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analyticsData.popularItems.map((item) => (
                <div key={item.rank} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">#{item.rank}</Badge>
                    <div>
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="text-sm text-gray-600">{item.quantity} sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${item.revenue.toFixed(2)}</p>
                    <p className="text-sm text-gray-500">revenue</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hourly Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Peak Hours</CardTitle>
            <CardDescription>Order distribution throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex items-end justify-between space-x-1">
              {analyticsData.hourlyOrders.map((hour) => {
                const maxOrders = Math.max(...analyticsData.hourlyOrders.map(h => h.orders))
                const height = (hour.orders / maxOrders) * 100
                
                return (
                  <div key={hour.hour} className="flex-1 flex flex-col items-center">
                    <div
                      className="bg-blue-500 rounded-t w-full min-h-[4px]"
                      style={{ height: `${height}%` }}
                    />
                    <div className="text-xs text-gray-500 mt-1">{hour.hour}:00</div>
                    <div className="text-xs font-medium">{hour.orders}</div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>How customers prefer to pay</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.paymentMethods.map((method) => (
                <div key={method.method} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{method.method}</span>
                    <span className="text-sm text-gray-600">{method.count} orders ({method.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${method.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Satisfaction */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Satisfaction</CardTitle>
          <CardDescription>Average ratings from customer feedback</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{analyticsData.averageRatings.overall}</div>
              <div className="text-sm text-gray-600">Overall Rating</div>
              <div className="text-xs text-gray-500 mt-1">{analyticsData.averageRatings.totalReviews} reviews</div>
            </div>
            
            {[
              { label: 'Food Quality', value: analyticsData.averageRatings.food },
              { label: 'Service', value: analyticsData.averageRatings.service },
              { label: 'Speed', value: analyticsData.averageRatings.speed },
              { label: 'Value', value: analyticsData.averageRatings.value },
            ].map((rating) => (
              <div key={rating.label} className="text-center">
                <div className="text-2xl font-bold">{rating.value}</div>
                <div className="text-sm text-gray-600">{rating.label}</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(rating.value / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}