#!/bin/bash

# Restaurant QR Ordering System - Vercel Deployment Script

echo "🚀 Starting deployment to Vercel..."

# Step 1: Login to Vercel (if not already logged in)
echo "📋 Please login to Vercel if prompted..."
vercel login

# Step 2: Set up the project
echo "🔧 Setting up Vercel project..."
vercel --yes

# Step 3: Set environment variables
echo "⚙️  Please set up your environment variables in Vercel dashboard:"
echo "   1. DATABASE_URL (Supabase connection string)"
echo "   2. NEXTAUTH_SECRET (random 64-character string)" 
echo "   3. JWT_SECRET (random 64-character string)"
echo "   4. NEXTAUTH_URL (your deployment URL)"
echo "   5. NEXT_PUBLIC_APP_URL (your deployment URL)"

# Step 4: Deploy to production
echo "🚀 Deploying to production..."
vercel --prod

echo "✅ Deployment complete!"
echo "📱 Your restaurant QR ordering system is now live!"