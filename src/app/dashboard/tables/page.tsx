'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  QrCodeIcon,
  PrinterIcon,
  EyeIcon,
  LinkIcon,
  ArrowPathIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import { QRCodeService } from '@/lib/qr-code'

interface Table {
  id: string
  number: string
  capacity: number
  qrCode: string
  qrCodeDataURL?: string
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'OUT_OF_SERVICE'
  currentOrderId: string | null
  createdAt: string
  updatedAt: string
}

const statusColors = {
  AVAILABLE: 'bg-green-100 text-green-800',
  OCCUPIED: 'bg-red-100 text-red-800',
  RESERVED: 'bg-yellow-100 text-yellow-800',
  OUT_OF_SERVICE: 'bg-gray-100 text-gray-800',
}

const statusIcons = {
  AVAILABLE: '✓',
  OCCUPIED: '●',
  RESERVED: '◐',
  OUT_OF_SERVICE: '✕',
}

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddTable, setShowAddTable] = useState(false)
  const [editingTable, setEditingTable] = useState<Table | null>(null)
  const [selectedQR, setSelectedQR] = useState<{ code: string; dataURL: string; url: string } | null>(null)
  const [user, setUser] = useState<any>(null)
  const [qrGenerating, setQrGenerating] = useState<Set<string>>(new Set())

  useEffect(() => {
    // Get user info from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      fetchTables(parsedUser)
    } else {
      fetchTables(null)
    }
  }, [])

  const fetchTables = async (currentUser: any = user) => {
    setLoading(true)
    try {
      // Mock data for tables
      const mockTables: Table[] = [
        {
          id: '1',
          number: '1',
          capacity: 2,
          qrCode: 'QR001_restaurant_table_1',
          status: 'AVAILABLE',
          currentOrderId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          number: '2',
          capacity: 4,
          qrCode: 'QR002_restaurant_table_2',
          status: 'OCCUPIED',
          currentOrderId: 'order_123',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          number: '3',
          capacity: 6,
          qrCode: 'QR003_restaurant_table_3',
          status: 'RESERVED',
          currentOrderId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '4',
          number: '4',
          capacity: 2,
          qrCode: 'QR004_restaurant_table_4',
          status: 'OUT_OF_SERVICE',
          currentOrderId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '5',
          number: '5',
          capacity: 8,
          qrCode: 'QR005_restaurant_table_5',
          status: 'AVAILABLE',
          currentOrderId: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]
      
      // Generate QR codes for all tables
      const restaurantId = currentUser?.restaurantId || currentUser?.id || 'demo-restaurant'
      console.log('Generating QR codes with restaurant ID:', restaurantId)
      console.log('Current user data:', currentUser)
      
      const tablesWithQR = await Promise.all(
        mockTables.map(async (table) => {
          try {
            const qrCodeDataURL = await QRCodeService.generateQRCode(restaurantId, table.number)
            console.log(`Generated QR code for table ${table.number}:`, qrCodeDataURL ? 'Success' : 'Failed')
            return { ...table, qrCodeDataURL }
          } catch (error) {
            console.error(`Failed to generate QR code for table ${table.number}:`, error)
            return table
          }
        })
      )
      
      setTables(tablesWithQR)
    } catch (error) {
      console.error('Error fetching tables:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateTableStatus = async (tableId: string, newStatus: Table['status']) => {
    try {
      setTables(tables.map(table => 
        table.id === tableId ? { ...table, status: newStatus } : table
      ))
    } catch (error) {
      console.error('Error updating table status:', error)
    }
  }

  const generateNewQRCode = async (tableId: string) => {
    const restaurantId = user?.restaurantId || user?.id || 'demo-restaurant'
    
    setQrGenerating(prev => new Set(prev.add(tableId)))
    
    try {
      const table = tables.find(t => t.id === tableId)
      if (!table) return
      
      const newQRCodeDataURL = await QRCodeService.generateQRCode(restaurantId, table.number)
      const newQRCode = `QR${Date.now()}_restaurant_table_${table.number}`
      
      setTables(tables.map(t => 
        t.id === tableId ? { ...t, qrCode: newQRCode, qrCodeDataURL: newQRCodeDataURL } : t
      ))
    } catch (error) {
      console.error('Error generating QR code:', error)
    } finally {
      setQrGenerating(prev => {
        const newSet = new Set(prev)
        newSet.delete(tableId)
        return newSet
      })
    }
  }

  const getMenuURL = (tableNumber: string) => {
    const restaurantId = user?.restaurantId || user?.id || 'demo-restaurant'
    return `${window.location.origin}/menu/${restaurantId}/${tableNumber}`
  }

  const getTableStats = () => {
    const stats = tables.reduce((acc, table) => {
      acc[table.status] = (acc[table.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      total: tables.length,
      available: stats.AVAILABLE || 0,
      occupied: stats.OCCUPIED || 0,
      reserved: stats.RESERVED || 0,
      outOfService: stats.OUT_OF_SERVICE || 0,
    }
  }

  const stats = getTableStats()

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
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
          <h1 className="text-2xl font-bold text-gray-900">Table Management</h1>
          <p className="text-gray-600">Manage restaurant tables and QR codes</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => fetchTables(user)} variant="outline">
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddTable(true)}>
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Table
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <UserGroupIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Tables</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <div>
                <div className="text-xl font-bold">{stats.available}</div>
                <div className="text-sm text-gray-600">Available</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
              <div>
                <div className="text-xl font-bold">{stats.occupied}</div>
                <div className="text-sm text-gray-600">Occupied</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
              <div>
                <div className="text-xl font-bold">{stats.reserved}</div>
                <div className="text-sm text-gray-600">Reserved</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-500 rounded-full mr-3"></div>
              <div>
                <div className="text-xl font-bold">{stats.outOfService}</div>
                <div className="text-sm text-gray-600">Out of Service</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <Card key={table.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">Table {table.number}</CardTitle>
                  <CardDescription>Capacity: {table.capacity} people</CardDescription>
                </div>
                <Badge className={statusColors[table.status]}>
                  {statusIcons[table.status]} {table.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* QR Code Section */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">QR Code</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedQR({
                      code: table.qrCode,
                      dataURL: table.qrCodeDataURL || '',
                      url: getMenuURL(table.number)
                    })}
                  >
                    <EyeIcon className="h-4 w-4 mr-1" />
                    View
                  </Button>
                </div>
                
                <div className="text-center mb-3">
                  {/* Real QR Code */}
                  {table.qrCodeDataURL ? (
                    <img 
                      src={table.qrCodeDataURL} 
                      alt={`QR Code for Table ${table.number}`}
                      className="w-24 h-24 mx-auto border-2 border-gray-300 rounded"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-white border-2 border-gray-300 mx-auto flex items-center justify-center rounded">
                      <div className="text-center">
                        <QrCodeIcon className="h-8 w-8 text-gray-400 mx-auto mb-1" />
                        <div className="text-xs text-gray-500">Loading...</div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="text-xs text-gray-600 text-center mb-3">
                  Menu URL: {getMenuURL(table.number)}
                </div>
                
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => generateNewQRCode(table.id)}
                    disabled={qrGenerating.has(table.id)}
                  >
                    <ArrowPathIcon className={`h-4 w-4 mr-1 ${qrGenerating.has(table.id) ? 'animate-spin' : ''}`} />
                    {qrGenerating.has(table.id) ? 'Generating...' : 'Regenerate'}
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <PrinterIcon className="h-4 w-4 mr-1" />
                    Print
                  </Button>
                </div>
              </div>

              {/* Current Order */}
              {table.currentOrderId && (
                <div className="bg-orange-50 p-3 rounded-lg">
                  <h4 className="font-medium text-orange-900 mb-1">Current Order</h4>
                  <p className="text-sm text-orange-700">#{table.currentOrderId}</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    <LinkIcon className="h-4 w-4 mr-1" />
                    View Order
                  </Button>
                </div>
              )}

              {/* Status Controls */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Table Status</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={table.status === 'AVAILABLE' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateTableStatus(table.id, 'AVAILABLE')}
                  >
                    Available
                  </Button>
                  <Button
                    variant={table.status === 'OCCUPIED' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateTableStatus(table.id, 'OCCUPIED')}
                  >
                    Occupied
                  </Button>
                  <Button
                    variant={table.status === 'RESERVED' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateTableStatus(table.id, 'RESERVED')}
                  >
                    Reserved
                  </Button>
                  <Button
                    variant={table.status === 'OUT_OF_SERVICE' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => updateTableStatus(table.id, 'OUT_OF_SERVICE')}
                  >
                    Out of Service
                  </Button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingTable(table)}
                >
                  <PencilIcon className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="text-red-600">
                  <TrashIcon className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Table Modal */}
      {showAddTable && (
        <AddTableModal
          onClose={() => setShowAddTable(false)}
          onAdd={(table) => {
            setTables([...tables, table])
            setShowAddTable(false)
          }}
        />
      )}

      {/* Edit Table Modal */}
      {editingTable && (
        <EditTableModal
          table={editingTable}
          onClose={() => setEditingTable(null)}
          onUpdate={(updatedTable) => {
            setTables(tables.map(t => t.id === updatedTable.id ? updatedTable : t))
            setEditingTable(null)
          }}
        />
      )}

      {/* QR Code Modal */}
      {selectedQR && (
        <QRCodeModal
          qrCode={selectedQR}
          onClose={() => setSelectedQR(null)}
        />
      )}
    </div>
  )
}

function AddTableModal({ onClose, onAdd }: { onClose: () => void; onAdd: (table: Table) => void }) {
  const [tableNumber, setTableNumber] = useState('')
  const [capacity, setCapacity] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newTable: Table = {
      id: Date.now().toString(),
      number: tableNumber,
      capacity: parseInt(capacity),
      qrCode: `QR${Date.now()}_restaurant_table_${tableNumber}`,
      status: 'AVAILABLE',
      currentOrderId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    onAdd(newTable)
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Add New Table</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="tableNumber" className="text-gray-700 font-medium">Table Number</Label>
              <Input
                id="tableNumber"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter table number"
              />
            </div>
            <div>
              <Label htmlFor="capacity" className="text-gray-700 font-medium">Capacity (number of people)</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter seating capacity"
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
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
              >
                Add Table
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function EditTableModal({ table, onClose, onUpdate }: { table: Table; onClose: () => void; onUpdate: (table: Table) => void }) {
  const [tableNumber, setTableNumber] = useState(table.number)
  const [capacity, setCapacity] = useState(table.capacity.toString())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedTable: Table = {
      ...table,
      number: tableNumber,
      capacity: parseInt(capacity),
      updatedAt: new Date().toISOString(),
    }
    onUpdate(updatedTable)
  }

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-t-lg">
          <CardTitle className="text-white">Edit Table</CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="tableNumber" className="text-gray-700 font-medium">Table Number</Label>
              <Input
                id="tableNumber"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter table number"
              />
            </div>
            <div>
              <Label htmlFor="capacity" className="text-gray-700 font-medium">Capacity (number of people)</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
                className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                placeholder="Enter seating capacity"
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
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
              >
                Update Table
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function QRCodeModal({ qrCode, onClose }: { qrCode: { code: string; dataURL: string; url: string }; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4 bg-white shadow-2xl border-0">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
          <CardTitle className="text-white">QR Code</CardTitle>
          <CardDescription className="text-blue-100">Scan this code to access the menu</CardDescription>
        </CardHeader>
        <CardContent className="p-6 bg-white text-center space-y-4">
          {/* Large QR Code */}
          {qrCode.dataURL ? (
            <img 
              src={qrCode.dataURL} 
              alt="QR Code for menu access"
              className="w-48 h-48 mx-auto border-2 border-gray-300 rounded bg-white p-2"
            />
          ) : (
            <div className="w-48 h-48 bg-white border-2 border-gray-300 mx-auto flex items-center justify-center rounded">
              <div className="text-center">
                <QrCodeIcon className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                <div className="text-sm text-gray-500">QR Code not available</div>
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">Menu URL:</p>
            <p className="text-xs text-gray-600 break-all bg-gray-50 p-2 rounded">{qrCode.url}</p>
            <p className="text-xs text-gray-500">QR Code ID: {qrCode.code}</p>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Close
            </Button>
            <Button 
              onClick={() => window.print()}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
            >
              <PrinterIcon className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}