'use client'

import { useParams } from 'next/navigation'
import { FeedbackForm } from '@/components/feedback/FeedbackForm'

export default function FeedbackPage() {
  const params = useParams()
  const restaurantId = params.restaurantId as string
  const orderId = params.orderId as string | undefined

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            We Value Your Feedback
          </h1>
          <p className="text-gray-600">
            Help us serve you better by sharing your dining experience
          </p>
        </div>
        
        <FeedbackForm 
          restaurantId={restaurantId}
          orderId={orderId}
        />
      </div>
    </div>
  )
}