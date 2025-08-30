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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Cog6ToothIcon,
  BuildingStorefrontIcon,
  ClockIcon,
  CurrencyDollarIcon,
  BellIcon,
  UserGroupIcon,
  PrinterIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'

interface RestaurantSettings {
  id: string
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  currency: string
  taxRate: number
  serviceChargeRate: number
  acceptsOnlinePayments: boolean
  requiresTableService: boolean
  autoAcceptOrders: boolean
}

interface OperatingHours {
  id: string
  dayOfWeek: number
  openTime: string
  closeTime: string
  isOpen: boolean
}

const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
]

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
]

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [restaurantSettings, setRestaurantSettings] = useState<RestaurantSettings | null>(null)
  const [operatingHours, setOperatingHours] = useState<OperatingHours[]>([])
  const [activeTab, setActiveTab] = useState('general')

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      fetchSettings(parsedUser)
    }
  }, [])

  const fetchSettings = async (currentUser: any) => {
    setLoading(true)
    try {
      // Mock data for now - in real implementation, fetch from API
      const mockSettings: RestaurantSettings = {
        id: 'settings_1',
        name: currentUser?.restaurantName || 'My Restaurant',
        description: 'A wonderful dining experience with fresh ingredients and exceptional service.',
        address: '123 Main Street, City, State 12345',
        phone: '+1 (555) 123-4567',
        email: 'contact@myrestaurant.com',
        website: 'https://myrestaurant.com',
        currency: 'USD',
        taxRate: 8.75,
        serviceChargeRate: 0,
        acceptsOnlinePayments: true,
        requiresTableService: false,
        autoAcceptOrders: true,
      }

      const mockOperatingHours: OperatingHours[] = Array.from({ length: 7 }, (_, day) => ({
        id: `hours_${day}`,
        dayOfWeek: day,
        openTime: '09:00',
        closeTime: '22:00',
        isOpen: day !== 0, // Closed on Sunday by default
      }))

      setRestaurantSettings(mockSettings)
      setOperatingHours(mockOperatingHours)
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveRestaurantInfo = async (updatedSettings: Partial<RestaurantSettings>) => {
    setSaving(true)
    try {
      setRestaurantSettings(prev => prev ? { ...prev, ...updatedSettings } : null)
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('Settings saved:', updatedSettings)
    } catch (error) {
      console.error('Error saving settings:', error)
    } finally {
      setSaving(false)
    }
  }

  const saveOperatingHours = async (updatedHours: OperatingHours[]) => {
    setSaving(true)
    try {
      setOperatingHours(updatedHours)
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log('Operating hours saved:', updatedHours)
    } catch (error) {
      console.error('Error saving operating hours:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!restaurantSettings) {
    return (
      <div className="text-center py-12">
        <Cog6ToothIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Settings not found</h3>
        <p className="text-gray-600">Unable to load restaurant settings.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Restaurant Settings</h1>
          <p className="text-gray-600">Manage your restaurant configuration and preferences</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <PrinterIcon className="h-4 w-4 mr-2" />
            Export Settings
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="hours">Hours</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <RestaurantInfoCard 
            settings={restaurantSettings} 
            onSave={saveRestaurantInfo}
            saving={saving}
          />
        </TabsContent>

        {/* Operating Hours */}
        <TabsContent value="hours" className="space-y-6">
          <OperatingHoursCard 
            hours={operatingHours} 
            onSave={saveOperatingHours}
            saving={saving}
          />
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payments" className="space-y-6">
          <PaymentSettingsCard 
            settings={restaurantSettings} 
            onSave={saveRestaurantInfo}
            saving={saving}
          />
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <NotificationSettingsCard />
        </TabsContent>

        {/* Staff Management */}
        <TabsContent value="staff" className="space-y-6">
          <StaffManagementCard />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Restaurant Information Card Component
function RestaurantInfoCard({ 
  settings, 
  onSave, 
  saving 
}: { 
  settings: RestaurantSettings
  onSave: (settings: Partial<RestaurantSettings>) => void
  saving: boolean 
}) {
  const [formData, setFormData] = useState({
    name: settings.name,
    description: settings.description,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    website: settings.website,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-t-lg">
        <div className="flex items-center">
          <BuildingStorefrontIcon className="h-6 w-6 mr-2" />
          <div>
            <CardTitle className="text-white">Restaurant Information</CardTitle>
            <CardDescription className="text-orange-100">
              Basic information about your restaurant
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-gray-700 font-medium">Restaurant Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="Enter restaurant name"
                required
              />
            </div>
            <div>
              <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number *</Label>
              <div className="relative mt-1">
                <PhoneIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  placeholder="+1 (555) 123-4567"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="text-gray-700 font-medium">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              placeholder="Describe your restaurant"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="address" className="text-gray-700 font-medium">Address *</Label>
            <div className="relative mt-1">
              <MapPinIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                placeholder="123 Main St, City, State 12345"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email" className="text-gray-700 font-medium">Email *</Label>
              <div className="relative mt-1">
                <EnvelopeIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  placeholder="contact@restaurant.com"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="website" className="text-gray-700 font-medium">Website</Label>
              <div className="relative mt-1">
                <GlobeAltIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  className="pl-10 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                  placeholder="https://restaurant.com"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              disabled={saving}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// Operating Hours Card Component
function OperatingHoursCard({ 
  hours, 
  onSave, 
  saving 
}: { 
  hours: OperatingHours[]
  onSave: (hours: OperatingHours[]) => void
  saving: boolean 
}) {
  const [workingHours, setWorkingHours] = useState(hours)

  const updateHours = (dayIndex: number, field: keyof OperatingHours, value: any) => {
    const updated = workingHours.map((hour, index) =>
      index === dayIndex ? { ...hour, [field]: value } : hour
    )
    setWorkingHours(updated)
  }

  const handleSave = () => {
    onSave(workingHours)
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-t-lg">
        <div className="flex items-center">
          <ClockIcon className="h-6 w-6 mr-2" />
          <div>
            <CardTitle className="text-white">Operating Hours</CardTitle>
            <CardDescription className="text-green-100">
              Set your restaurant's opening and closing times
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {workingHours.map((hour, index) => (
            <div key={hour.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
              <div className="w-24">
                <span className="font-medium text-gray-900">{DAYS_OF_WEEK[index]}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={hour.isOpen}
                  onCheckedChange={(checked) => updateHours(index, 'isOpen', checked)}
                />
                <span className="text-sm text-gray-600">{hour.isOpen ? 'Open' : 'Closed'}</span>
              </div>
              {hour.isOpen && (
                <>
                  <div>
                    <Label htmlFor={`open-${index}`} className="text-sm text-gray-600">Open</Label>
                    <Input
                      id={`open-${index}`}
                      type="time"
                      value={hour.openTime}
                      onChange={(e) => updateHours(index, 'openTime', e.target.value)}
                      className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`close-${index}`} className="text-sm text-gray-600">Close</Label>
                    <Input
                      id={`close-${index}`}
                      type="time"
                      value={hour.closeTime}
                      onChange={(e) => updateHours(index, 'closeTime', e.target.value)}
                      className="mt-1 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-4">
          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
          >
            {saving ? 'Saving...' : 'Save Hours'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Payment Settings Card Component
function PaymentSettingsCard({ 
  settings, 
  onSave, 
  saving 
}: { 
  settings: RestaurantSettings
  onSave: (settings: Partial<RestaurantSettings>) => void
  saving: boolean 
}) {
  const [paymentSettings, setPaymentSettings] = useState({
    currency: settings.currency,
    taxRate: settings.taxRate,
    serviceChargeRate: settings.serviceChargeRate,
    acceptsOnlinePayments: settings.acceptsOnlinePayments,
  })

  const [razorpayConfig, setRazorpayConfig] = useState({
    enabled: false,
    testMode: true,
    testKeyId: '',
    testKeySecret: '',
    liveKeyId: '',
    liveKeySecret: '',
    webhookUrl: '',
    webhookSecret: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(paymentSettings)
  }

  const handleChange = (field: string, value: any) => {
    setPaymentSettings(prev => ({ ...prev, [field]: value }))
  }

  const handleRazorpayChange = (field: string, value: any) => {
    setRazorpayConfig(prev => ({ ...prev, [field]: value }))
  }

  const saveRazorpayConfig = () => {
    // In real implementation, this would save to backend
    console.log('Razorpay configuration saved:', razorpayConfig)
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
        <div className="flex items-center">
          <CurrencyDollarIcon className="h-6 w-6 mr-2" />
          <div>
            <CardTitle className="text-white">Payment Settings</CardTitle>
            <CardDescription className="text-blue-100">
              Configure pricing and payment options
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="currency" className="text-gray-700 font-medium">Currency</Label>
              <select
                id="currency"
                value={paymentSettings.currency}
                onChange={(e) => handleChange('currency', e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.name} ({currency.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="taxRate" className="text-gray-700 font-medium">Tax Rate (%)</Label>
              <Input
                id="taxRate"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={paymentSettings.taxRate}
                onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                placeholder="8.75"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="serviceCharge" className="text-gray-700 font-medium">Service Charge Rate (%)</Label>
            <Input
              id="serviceCharge"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={paymentSettings.serviceChargeRate}
              onChange={(e) => handleChange('serviceChargeRate', parseFloat(e.target.value) || 0)}
              className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-sm text-gray-600 mt-1">
              Optional service charge added to orders (0 for no service charge)
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={paymentSettings.acceptsOnlinePayments}
              onCheckedChange={(checked) => handleChange('acceptsOnlinePayments', checked)}
            />
            <Label className="text-gray-700 font-medium">Accept Online Payments</Label>
          </div>

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              disabled={saving}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
            >
              {saving ? 'Saving...' : 'Save Payment Settings'}
            </Button>
          </div>
        </form>

        {/* Razorpay Payment Gateway Configuration */}
        <div className="mt-8 border-t border-gray-200 pt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 3.95-.36.1-.74.15-1.13.15-.27 0-.54-.03-.8-.08.54 1.69 2.11 2.95 4 2.98-1.46 1.16-3.31 1.84-5.33 1.84-.35 0-.69-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                </svg>
                Razorpay Payment Gateway
              </h3>
              <p className="text-sm text-gray-600">Configure Razorpay for secure online payments</p>
            </div>
            <Switch
              checked={razorpayConfig.enabled}
              onCheckedChange={(checked) => handleRazorpayChange('enabled', checked)}
            />
          </div>

          {razorpayConfig.enabled && (
            <div className="space-y-6 bg-gray-50 p-6 rounded-lg">
              {/* Test/Live Mode Toggle */}
              <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">Environment Mode</span>
                  <p className="text-sm text-gray-600">Switch between test and live mode</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`text-sm font-medium ${
                    razorpayConfig.testMode ? 'text-orange-600' : 'text-gray-500'
                  }`}>
                    Test
                  </span>
                  <Switch
                    checked={!razorpayConfig.testMode}
                    onCheckedChange={(checked) => handleRazorpayChange('testMode', !checked)}
                  />
                  <span className={`text-sm font-medium ${
                    !razorpayConfig.testMode ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    Live
                  </span>
                </div>
              </div>

              {/* API Keys Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="razorpay-key-id" className="text-gray-700 font-medium">
                    {razorpayConfig.testMode ? 'Test' : 'Live'} Key ID
                  </Label>
                  <Input
                    id="razorpay-key-id"
                    type="text"
                    value={razorpayConfig.testMode ? razorpayConfig.testKeyId : razorpayConfig.liveKeyId}
                    onChange={(e) => handleRazorpayChange(
                      razorpayConfig.testMode ? 'testKeyId' : 'liveKeyId', 
                      e.target.value
                    )}
                    className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    placeholder={`rzp_${razorpayConfig.testMode ? 'test' : 'live'}_xxxxxxxxxx`}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Get this from Razorpay Dashboard → Settings → API Keys
                  </p>
                </div>
                <div>
                  <Label htmlFor="razorpay-key-secret" className="text-gray-700 font-medium">
                    {razorpayConfig.testMode ? 'Test' : 'Live'} Key Secret
                  </Label>
                  <Input
                    id="razorpay-key-secret"
                    type="password"
                    value={razorpayConfig.testMode ? razorpayConfig.testKeySecret : razorpayConfig.liveKeySecret}
                    onChange={(e) => handleRazorpayChange(
                      razorpayConfig.testMode ? 'testKeySecret' : 'liveKeySecret', 
                      e.target.value
                    )}
                    className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Enter your key secret"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Keep this secret and never share publicly
                  </p>
                </div>
              </div>

              {/* Webhook Configuration */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="webhook-url" className="text-gray-700 font-medium">
                    Webhook URL
                  </Label>
                  <Input
                    id="webhook-url"
                    type="url"
                    value={razorpayConfig.webhookUrl}
                    onChange={(e) => handleRazorpayChange('webhookUrl', e.target.value)}
                    className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="https://yourdomain.com/api/razorpay/webhook"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    URL where Razorpay will send payment notifications
                  </p>
                </div>
                <div>
                  <Label htmlFor="webhook-secret" className="text-gray-700 font-medium">
                    Webhook Secret
                  </Label>
                  <Input
                    id="webhook-secret"
                    type="password"
                    value={razorpayConfig.webhookSecret}
                    onChange={(e) => handleRazorpayChange('webhookSecret', e.target.value)}
                    className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Enter webhook secret for verification"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Used to verify webhook authenticity
                  </p>
                </div>
              </div>

              {/* Configuration Status */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Configuration Status</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      (razorpayConfig.testMode ? razorpayConfig.testKeyId : razorpayConfig.liveKeyId) 
                        ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <span className="text-gray-700">API Keys</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      razorpayConfig.webhookUrl ? 'bg-green-500' : 'bg-yellow-500'
                    }`}></div>
                    <span className="text-gray-700">Webhook URL</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      razorpayConfig.webhookSecret ? 'bg-green-500' : 'bg-yellow-500'
                    }`}></div>
                    <span className="text-gray-700">Webhook Security</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between pt-4">
                <div className="flex space-x-3">
                  <Button 
                    variant="outline" 
                    onClick={() => window.open('https://razorpay.com/docs/', '_blank')}
                    className="border-blue-500 text-blue-600 hover:bg-blue-50"
                  >
                    📚 View Documentation
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.open('https://dashboard.razorpay.com/', '_blank')}
                    className="border-green-500 text-green-600 hover:bg-green-50"
                  >
                    🚀 Open Dashboard
                  </Button>
                </div>
                <Button 
                  onClick={saveRazorpayConfig}
                  disabled={saving}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                >
                  {saving ? 'Saving...' : 'Save Razorpay Config'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Notification Settings Card Component
function NotificationSettingsCard() {
  const [notifications, setNotifications] = useState({
    newOrders: true,
    orderUpdates: true,
    lowStock: false,
    dailyReports: true,
    customerFeedback: true,
    systemMaintenance: true,
  })

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }))
  }

  const getNotificationDescription = (key: string) => {
    const descriptions: Record<string, string> = {
      newOrders: 'Get notified when new orders are placed',
      orderUpdates: 'Receive updates when order status changes',
      lowStock: 'Alert when menu items are running low',
      dailyReports: 'Daily summary of sales and performance',
      customerFeedback: 'Notifications for customer reviews and feedback',
      systemMaintenance: 'Important system updates and maintenance notices',
    }
    return descriptions[key] || ''
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center">
          <BellIcon className="h-6 w-6 mr-2" />
          <div>
            <CardTitle className="text-white">Notification Preferences</CardTitle>
            <CardDescription className="text-purple-100">
              Choose which notifications you want to receive
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {Object.entries(notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <span className="font-medium text-gray-900 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <p className="text-sm text-gray-600">
                  {getNotificationDescription(key)}
                </p>
              </div>
              <Switch
                checked={value}
                onCheckedChange={(checked) => handleNotificationChange(key, checked)}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-4">
          <Button className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white">
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Staff Management Card Component
function StaffManagementCard() {
  const [staff] = useState([
    { id: '1', name: 'John Doe', email: 'john@restaurant.com', role: 'Manager', status: 'Active' },
    { id: '2', name: 'Jane Smith', email: 'jane@restaurant.com', role: 'Server', status: 'Active' },
    { id: '3', name: 'Mike Johnson', email: 'mike@restaurant.com', role: 'Kitchen', status: 'Inactive' },
  ])

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <UserGroupIcon className="h-6 w-6 mr-2" />
            <div>
              <CardTitle className="text-white">Staff Management</CardTitle>
              <CardDescription className="text-indigo-100">
                Manage restaurant staff and permissions
              </CardDescription>
            </div>
          </div>
          <Button variant="outline" className="border-white text-white hover:bg-white hover:text-indigo-600">
            Add Staff Member
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {staff.map((member) => (
            <div key={member.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-medium">{member.name.split(' ').map(n => n[0]).join('')}</span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">{member.name}</div>
                  <div className="text-sm text-gray-600">{member.email}</div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Badge variant={member.role === 'Manager' ? 'default' : 'secondary'}>
                  {member.role}
                </Badge>
                <Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>
                  {member.status}
                </Badge>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600">
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}