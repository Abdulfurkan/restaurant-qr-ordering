import { useState, useEffect } from 'react'
import { Restaurant, MenuCategory, MenuItem, Order } from '@/lib/types'

// Custom hook for restaurant data
export function useRestaurant(restaurantId: string) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/public/restaurants/${restaurantId}`)
        if (!response.ok) {
          throw new Error('Failed to fetch restaurant')
        }
        const data = await response.json()
        setRestaurant(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    if (restaurantId) {
      fetchRestaurant()
    }
  }, [restaurantId])

  return { restaurant, loading, error }
}

// Custom hook for menu data
export function useMenu(restaurantId: string) {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/public/restaurants/${restaurantId}/menu`)
        if (!response.ok) {
          throw new Error('Failed to fetch menu')
        }
        const data = await response.json()
        setCategories(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    if (restaurantId) {
      fetchMenu()
    }
  }, [restaurantId])

  return { categories, loading, error }
}

// Custom hook for creating orders
export function useCreateOrder() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createOrder = async (orderData: any) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) {
        throw new Error('Failed to create order')
      }

      const order = await response.json()
      return order
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { createOrder, loading, error }
}

// Custom hook for order status tracking
export function useOrderStatus(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/orders/${orderId}`)
        if (!response.ok) {
          throw new Error('Failed to fetch order')
        }
        const data = await response.json()
        setOrder(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrder()
      
      // Set up polling for real-time updates
      const interval = setInterval(fetchOrder, 10000) // Update every 10 seconds
      return () => clearInterval(interval)
    }
  }, [orderId])

  return { order, loading, error }
}