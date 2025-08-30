'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  PhotoIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline'

interface MenuCategory {
  id: string
  name: string
  description: string | null
  sortOrder: number
  isActive: boolean
  items?: MenuItem[]
  _count?: {
    items: number
  }
}

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  image: string | null
  isAvailable: boolean
  allergens: string[]
  dietaryInfo: string[]
  preparationTime: number | null
  sortOrder: number
  variations: MenuItemVariation[]
}

interface MenuItemVariation {
  id: string
  name: string
  isRequired: boolean
  options: MenuItemOption[]
}

interface MenuItemOption {
  id: string
  name: string
  priceAdjustment: number
  isDefault: boolean
}

export default function MenuManagementPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showAddItem, setShowAddItem] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [user, setUser] = useState<any>(null)
  const [showCreateRestaurant, setShowCreateRestaurant] = useState(false)

  useEffect(() => {
    // Get user info from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      console.log('User data:', parsedUser) // Debug log
      setUser(parsedUser)
    } else {
      console.log('No user data found in localStorage') // Debug log
    }
  }, [])

  useEffect(() => {
    console.log('User changed:', user) // Debug log
    if (user?.restaurantId) {
      console.log('Fetching menu data for restaurant:', user.restaurantId) // Debug log
      fetchMenuData()
    } else if (user && !user.restaurantId) {
      console.log('User has no restaurant ID') // Debug log
      setLoading(false)
    }
  }, [user])

  const fetchMenuData = async () => {
    if (!user?.restaurantId) {
      console.log('No restaurant ID available, cannot fetch menu data') // Debug log
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('auth-token')
      if (!token) {
        console.error('No auth token found')
        setLoading(false)
        return
      }

      console.log('Fetching categories from:', `/api/restaurants/${user.restaurantId}/categories?includeItems=true`) // Debug log
      const response = await fetch(`/api/restaurants/${user.restaurantId}/categories?includeItems=true`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      console.log('API Response status:', response.status) // Debug log
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error:', errorText) // Debug log
        throw new Error('Failed to fetch menu data')
      }

      const data = await response.json()
      console.log('API Response data:', data) // Debug log
      if (data.success) {
        setCategories(data.data)
        if (data.data.length > 0) {
          setSelectedCategory(data.data[0].id)
        }
      }
    } catch (error) {
      console.error('Error fetching menu data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleItemAvailability = (categoryId: string, itemId: string) => {
    setCategories(categories.map(category => 
      category.id === categoryId
        ? {
            ...category,
            items: category.items?.map(item =>
              item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
            )
          }
        : category
    ))
  }

  const toggleCategoryStatus = (categoryId: string) => {
    setCategories(categories.map(category => 
      category.id === categoryId ? { ...category, isActive: !category.isActive } : category
    ))
  }

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="lg:col-span-3 h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600">Manage your restaurant's menu items and categories</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            onClick={() => setShowAddCategory(true)} 
            variant="outline"
            className="border-orange-300 text-orange-600 hover:bg-orange-50 hover:border-orange-400"
            disabled={!user?.restaurantId}
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Category
          </Button>
          <Button 
            onClick={() => setShowAddItem(true)}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
            disabled={!selectedCategory || !user?.restaurantId}
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Menu Item
          </Button>
        </div>
      </div>

      {/* Debug Information */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">Debug Info:</h4>
          <div className="text-xs text-yellow-700 space-y-1">
            <div>User ID: {user?.id || 'Not available'}</div>
            <div>Restaurant ID: {user?.restaurantId || 'Not available'}</div>
            <div>Categories loaded: {categories.length}</div>
            <div>Loading: {loading.toString()}</div>
          </div>
        </div>
      )}

      {/* No Restaurant Warning */}
      {user && !user.restaurantId && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <h3 className="text-lg font-medium text-red-800 mb-2">No Restaurant Found</h3>
          <p className="text-red-700 mb-4">
            You need to create a restaurant first before managing menus.
          </p>
          <div className="flex space-x-3">
            <Button 
              onClick={() => setShowCreateRestaurant(true)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Create Restaurant
            </Button>
            <div className="text-sm text-red-600">
              <p>Or use demo account: <strong>owner@restaurant.com</strong> / <strong>password123</strong></p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Categories</CardTitle>
            <CardDescription>Organize your menu items by category</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {categories.map((category) => (
              <div
                key={category.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-orange-50 border-orange-200'
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium">{category.name}</h3>
                    <p className="text-sm text-gray-500">
                      {category.items?.length || category._count?.items || 0} items
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={category.isActive ? "default" : "secondary"}>
                      {category.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleCategoryStatus(category.id)
                      }}
                    >
                      {category.isActive ? (
                        <EyeSlashIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Menu Items */}
        <div className="lg:col-span-3 space-y-4">
          {selectedCategoryData && (
            <>
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{selectedCategoryData.name}</CardTitle>
                      <CardDescription>{selectedCategoryData.description}</CardDescription>
                    </div>
                    <Badge variant={selectedCategoryData.isActive ? "default" : "secondary"}>
                      {selectedCategoryData.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
              </Card>

              {selectedCategoryData.items && selectedCategoryData.items.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items</h3>
                    <p className="text-gray-600 mb-4">
                      This category doesn't have any menu items yet.
                    </p>
                    <Button onClick={() => setShowAddItem(true)}>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Add First Item
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedCategoryData.items?.map((item) => (
                    <Card key={item.id} className={`${!item.isAvailable ? 'opacity-60' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold">{item.name}</h3>
                            <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                            <div className="text-2xl font-bold text-green-600">${item.price}</div>
                          </div>
                          <div className="flex flex-col items-end space-y-2">
                            <Switch
                              checked={item.isAvailable}
                              onCheckedChange={() => toggleItemAvailability(selectedCategoryData.id, item.id)}
                            />
                            <span className="text-xs text-gray-500">
                              {item.isAvailable ? 'Available' : 'Unavailable'}
                            </span>
                          </div>
                        </div>

                        {/* Item Details */}
                        <div className="space-y-2 mb-4">
                          {item.preparationTime && (
                            <div className="flex items-center text-sm text-gray-600">
                              <span className="font-medium">Prep time:</span>
                              <span className="ml-2">{item.preparationTime} minutes</span>
                            </div>
                          )}
                          
                          {item.allergens.length > 0 && (
                            <div className="flex items-center text-sm">
                              <span className="font-medium text-gray-600">Allergens:</span>
                              <div className="ml-2 flex flex-wrap gap-1">
                                {item.allergens.map((allergen) => (
                                  <Badge key={allergen} variant="secondary" className="text-xs">
                                    {allergen}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {item.dietaryInfo.length > 0 && (
                            <div className="flex items-center text-sm">
                              <span className="font-medium text-gray-600">Dietary:</span>
                              <div className="ml-2 flex flex-wrap gap-1">
                                {item.dietaryInfo.map((info) => (
                                  <Badge key={info} variant="outline" className="text-xs">
                                    {info}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Variations */}
                        {item.variations.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium text-sm mb-2">Customizations:</h4>
                            <div className="space-y-2">
                              {item.variations.map((variation) => (
                                <div key={variation.id} className="text-sm">
                                  <span className="font-medium">
                                    {variation.name} {variation.isRequired && <span className="text-red-500">*</span>}
                                  </span>
                                  <div className="ml-2 text-gray-600">
                                    {variation.options.map((option) => (
                                      <div key={option.id} className="flex justify-between">
                                        <span>{option.name}</span>
                                        {option.priceAdjustment !== 0 && (
                                          <span>+${option.priceAdjustment}</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex justify-between items-center">
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingItem(item)}
                            >
                              <PencilIcon className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600">
                              <TrashIcon className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm">
                              <ArrowUpIcon className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <ArrowDownIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddCategory && (
        <AddCategoryModal
          onClose={() => setShowAddCategory(false)}
          onAdd={(category) => {
            setCategories([...categories, category])
            setSelectedCategory(category.id)
            setShowAddCategory(false)
            // Refresh data to get the latest from server
            fetchMenuData()
          }}
        />
      )}

      {/* Add Item Modal */}
      {showAddItem && selectedCategoryData && (
        <AddItemModal
          categoryId={selectedCategoryData.id}
          onClose={() => setShowAddItem(false)}
          onAdd={(item) => {
            setCategories(categories.map(cat =>
              cat.id === selectedCategoryData.id
                ? { ...cat, items: [...(cat.items || []), item] }
                : cat
            ))
            setShowAddItem(false)
            // Refresh data to get the latest from server
            fetchMenuData()
          }}
        />
      )}

      {/* Edit Item Modal */}
      {editingItem && (
        <EditItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onUpdate={(updatedItem) => {
            setCategories(categories.map(cat => ({
              ...cat,
              items: cat.items?.map(item =>
                item.id === updatedItem.id ? updatedItem : item
              )
            })))
            setEditingItem(null)
          }}
        />
      )}

      {/* Create Restaurant Modal */}
      {showCreateRestaurant && (
        <CreateRestaurantModal
          onClose={() => setShowCreateRestaurant(false)}
          onSuccess={(restaurant) => {
            // Update user data with new restaurant
            const updatedUser = { ...user, restaurantId: restaurant.id }
            setUser(updatedUser)
            localStorage.setItem('user', JSON.stringify(updatedUser))
            setShowCreateRestaurant(false)
            // Refresh to load categories
            window.location.reload()
          }}
        />
      )}
    </div>
  )
}

// Modal components would be implemented here
function AddCategoryModal({ onClose, onAdd }: { onClose: () => void; onAdd: (category: MenuCategory) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const userData = localStorage.getItem('user')
      const token = localStorage.getItem('auth-token')
      
      if (!userData || !token) {
        throw new Error('Authentication required')
      }

      const user = JSON.parse(userData)
      if (!user.restaurantId) {
        throw new Error('Restaurant ID not found')
      }

      const response = await fetch(`/api/restaurants/${user.restaurantId}/categories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          description: description || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create category')
      }

      if (data.success) {
        // Transform the API response to match our interface
        const newCategory: MenuCategory = {
          ...data.data,
          items: [], // Categories come back with _count, but we want items array
        }
        onAdd(newCategory)
      }
    } catch (error) {
      console.error('Error creating category:', error)
      setError(error instanceof Error ? error.message : 'Failed to create category')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Add New Category</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">Category Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter category name"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter category description (optional)"
                rows={3}
                disabled={isSubmitting}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Adding...' : 'Add Category'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function AddItemModal({ categoryId, onClose, onAdd }: { categoryId: string; onClose: () => void; onAdd: (item: MenuItem) => void }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const userData = localStorage.getItem('user')
      const token = localStorage.getItem('auth-token')
      
      if (!userData || !token) {
        throw new Error('Authentication required')
      }

      const user = JSON.parse(userData)
      if (!user.restaurantId) {
        throw new Error('Restaurant ID not found')
      }

      const response = await fetch(`/api/restaurants/${user.restaurantId}/categories/${categoryId}/items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          categoryId,
          name,
          description: description || undefined,
          price: parseFloat(price),
          allergens: [],
          dietaryInfo: [],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create menu item')
      }

      if (data.success) {
        // Transform the API response to match our interface
        const newItem: MenuItem = {
          ...data.data,
          variations: data.data.variations || [],
        }
        onAdd(newItem)
      }
    } catch (error) {
      console.error('Error creating menu item:', error)
      setError(error instanceof Error ? error.message : 'Failed to create menu item')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Add New Menu Item</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">Item Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter menu item name"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter item description (optional)"
                rows={3}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="price" className="text-gray-700 font-medium">Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="0.00"
                disabled={isSubmitting}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Adding...' : 'Add Item'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function EditItemModal({ item, onClose, onUpdate }: { item: MenuItem; onClose: () => void; onUpdate: (item: MenuItem) => void }) {
  const [name, setName] = useState(item.name)
  const [description, setDescription] = useState(item.description || '')
  const [price, setPrice] = useState(item.price.toString())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedItem: MenuItem = {
      ...item,
      name,
      description: description || null,
      price: parseFloat(price),
    }
    onUpdate(updatedItem)
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Edit Menu Item</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">Item Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="price" className="text-gray-700 font-medium">Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
              >
                Update Item
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function CreateRestaurantModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (restaurant: any) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    email: '',
    website: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('auth-token')
      if (!token) {
        throw new Error('Authentication required')
      }

      const response = await fetch('/api/restaurants', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          website: formData.website || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle validation errors specifically
        if (response.status === 422 && data.errors) {
          // Show first validation error
          const firstError = Object.entries(data.errors)[0]
          if (firstError) {
            const [field, message] = firstError
            throw new Error(`${field}: ${message}`)
          }
        }
        throw new Error(data.error || 'Failed to create restaurant')
      }

      if (data.success) {
        onSuccess(data.data)
      }
    } catch (error) {
      console.error('Error creating restaurant:', error)
      setError(error instanceof Error ? error.message : 'Failed to create restaurant')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-lg mx-4 bg-white shadow-2xl border-0 max-h-[90vh] overflow-y-auto">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Create Your Restaurant</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">Restaurant Name *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter restaurant name"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Describe your restaurant"
                rows={3}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="address" className="text-gray-700 font-medium">Address *</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="123 Main St, City, State 12345 (minimum 10 characters)"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number *</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="+1 (555) 123-4567 (minimum 10 characters)"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-gray-700 font-medium">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Restaurant email address"
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="website" className="text-gray-700 font-medium">Website</Label>
              <Input
                id="website"
                name="website"
                type="url"
                value={formData.website}
                onChange={handleInputChange}
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="https://your-restaurant-website.com"
                disabled={isSubmitting}
              />
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create Restaurant'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}