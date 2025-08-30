'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { StarIcon } from '@heroicons/react/24/solid'
import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline'

interface FeedbackFormProps {
  restaurantId: string
  orderId?: string
  onSuccess?: () => void
}

interface RatingProps {
  label: string
  value: number
  onChange: (value: number) => void
  required?: boolean
}

function StarRating({ label, value, onChange, required = false }: RatingProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded"
          >
            {star <= value ? (
              <StarIcon className="h-6 w-6 text-yellow-400" />
            ) : (
              <StarOutlineIcon className="h-6 w-6 text-gray-300 hover:text-yellow-400 transition-colors" />
            )}
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600">
          {value > 0 ? `${value}/5` : 'Not rated'}
        </span>
      </div>
    </div>
  )
}

export function FeedbackForm({ restaurantId, orderId, onSuccess }: FeedbackFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    rating: 0,
    comment: '',
    serviceRating: 0,
    foodRating: 0,
    speedRating: 0,
    valueRating: 0,
    isAnonymous: false,
    isPublic: true,
  })
  
  const router = useRouter()

  const handleRatingChange = (field: string, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.rating === 0) {
      alert('Please provide an overall rating')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const response = await fetch(`/api/restaurants/${restaurantId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          ...(orderId && { orderId }),
        }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        if (onSuccess) {
          onSuccess()
        } else {
          alert('Thank you for your feedback!')
          router.push(`/menu/${restaurantId}`)
        }
      } else {
        alert(result.error || 'Failed to submit feedback')
      }
    } catch (error) {
      console.error('Error submitting feedback:', error)
      alert('Failed to submit feedback. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-900">
          Share Your Experience
        </CardTitle>
        <CardDescription>
          Your feedback helps us improve our service and helps other customers make informed decisions.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Information */}
          {!formData.isAnonymous && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Name (Optional)</Label>
                <Input
                  id="customerName"
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => handleInputChange('customerName', e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerEmail">Email (Optional)</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
            </div>
          )}

          {/* Overall Rating */}
          <StarRating
            label="Overall Experience"
            value={formData.rating}
            onChange={(value) => handleRatingChange('rating', value)}
            required
          />

          {/* Detailed Ratings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StarRating
              label="Food Quality"
              value={formData.foodRating}
              onChange={(value) => handleRatingChange('foodRating', value)}
            />
            <StarRating
              label="Service"
              value={formData.serviceRating}
              onChange={(value) => handleRatingChange('serviceRating', value)}
            />
            <StarRating
              label="Speed"
              value={formData.speedRating}
              onChange={(value) => handleRatingChange('speedRating', value)}
            />
            <StarRating
              label="Value for Money"
              value={formData.valueRating}
              onChange={(value) => handleRatingChange('valueRating', value)}
            />
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="comment">Comments (Optional)</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => handleInputChange('comment', e.target.value)}
              placeholder="Tell us about your experience..."
              rows={4}
            />
          </div>

          {/* Privacy Options */}
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="anonymous">Submit anonymously</Label>
                <p className="text-sm text-gray-500">
                  Your name and email won't be shown with your feedback
                </p>
              </div>
              <Switch
                id="anonymous"
                checked={formData.isAnonymous}
                onCheckedChange={(checked) => handleInputChange('isAnonymous', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="public">Make feedback public</Label>
                <p className="text-sm text-gray-500">
                  Allow other customers to see your feedback
                </p>
              </div>
              <Switch
                id="public"
                checked={formData.isPublic}
                onCheckedChange={(checked) => handleInputChange('isPublic', checked)}
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || formData.rating === 0}
            className="w-full"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}