'use client'

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { CartItem, MenuItem, SelectedOption } from '@/lib/types'

interface CustomerState {
  restaurantId: string | null
  tableId: string | null
  cart: CartItem[]
  customerInfo: {
    name: string
    phone: string
  }
  orderTotal: number
  isLoading: boolean
  error: string | null
}

type CustomerAction =
  | { type: 'SET_RESTAURANT'; payload: string }
  | { type: 'SET_TABLE'; payload: string }
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'UPDATE_CART_ITEM'; payload: { index: number; item: CartItem } }
  | { type: 'REMOVE_FROM_CART'; payload: number }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CUSTOMER_INFO'; payload: { name: string; phone: string } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CALCULATE_TOTAL' }

const initialState: CustomerState = {
  restaurantId: null,
  tableId: null,
  cart: [],
  customerInfo: { name: '', phone: '' },
  orderTotal: 0,
  isLoading: false,
  error: null,
}

function customerReducer(state: CustomerState, action: CustomerAction): CustomerState {
  switch (action.type) {
    case 'SET_RESTAURANT':
      return { ...state, restaurantId: action.payload }
    
    case 'SET_TABLE':
      return { ...state, tableId: action.payload }
    
    case 'ADD_TO_CART':
      const newCart = [...state.cart, action.payload]
      return { ...state, cart: newCart }
    
    case 'UPDATE_CART_ITEM':
      const updatedCart = [...state.cart]
      updatedCart[action.payload.index] = action.payload.item
      return { ...state, cart: updatedCart }
    
    case 'REMOVE_FROM_CART':
      const filteredCart = state.cart.filter((_, index) => index !== action.payload)
      return { ...state, cart: filteredCart }
    
    case 'CLEAR_CART':
      return { ...state, cart: [], orderTotal: 0 }
    
    case 'SET_CUSTOMER_INFO':
      return { ...state, customerInfo: action.payload }
    
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    
    case 'CALCULATE_TOTAL':
      const total = state.cart.reduce((sum, item) => sum + item.totalPrice, 0)
      return { ...state, orderTotal: total }
    
    default:
      return state
  }
}

interface CustomerContextType {
  state: CustomerState
  dispatch: React.Dispatch<CustomerAction>
  addToCart: (menuItem: MenuItem, quantity: number, selectedOptions: SelectedOption[], specialInstructions?: string) => void
  updateCartItem: (index: number, quantity: number, selectedOptions: SelectedOption[], specialInstructions?: string) => void
  removeFromCart: (index: number) => void
  clearCart: () => void
  setCustomerInfo: (name: string, phone: string) => void
  calculateItemPrice: (menuItem: MenuItem, selectedOptions: SelectedOption[]) => number
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined)

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(customerReducer, initialState)

  // Calculate total whenever cart changes
  useEffect(() => {
    dispatch({ type: 'CALCULATE_TOTAL' })
  }, [state.cart])

  // Persist cart to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('restaurant-cart')
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart)
          parsedCart.forEach((item: CartItem) => {
            dispatch({ type: 'ADD_TO_CART', payload: item })
          })
        } catch (error) {
          console.error('Failed to load saved cart:', error)
        }
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('restaurant-cart', JSON.stringify(state.cart))
    }
  }, [state.cart])

  const calculateItemPrice = (menuItem: MenuItem, selectedOptions: SelectedOption[]): number => {
    let price = menuItem.price
    selectedOptions.forEach(option => {
      price += option.priceAdjustment
    })
    return price
  }

  const addToCart = (
    menuItem: MenuItem,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => {
    const totalPrice = calculateItemPrice(menuItem, selectedOptions) * quantity
    
    const cartItem: CartItem = {
      menuItem,
      quantity,
      selectedOptions,
      specialInstructions,
      totalPrice,
    }

    dispatch({ type: 'ADD_TO_CART', payload: cartItem })
  }

  const updateCartItem = (
    index: number,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => {
    const existingItem = state.cart[index]
    if (!existingItem) return

    const totalPrice = calculateItemPrice(existingItem.menuItem, selectedOptions) * quantity
    
    const updatedItem: CartItem = {
      ...existingItem,
      quantity,
      selectedOptions,
      specialInstructions,
      totalPrice,
    }

    dispatch({ type: 'UPDATE_CART_ITEM', payload: { index, item: updatedItem } })
  }

  const removeFromCart = (index: number) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: index })
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
  }

  const setCustomerInfo = (name: string, phone: string) => {
    dispatch({ type: 'SET_CUSTOMER_INFO', payload: { name, phone } })
  }

  return (
    <CustomerContext.Provider
      value={{
        state,
        dispatch,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        setCustomerInfo,
        calculateItemPrice,
      }}
    >
      {children}
    </CustomerContext.Provider>
  )
}

export function useCustomer() {
  const context = useContext(CustomerContext)
  if (context === undefined) {
    throw new Error('useCustomer must be used within a CustomerProvider')
  }
  return context
}