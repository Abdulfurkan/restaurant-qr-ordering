#!/bin/bash

echo "🚀 Deploying to Cloud Database"
echo "==============================="
echo ""

echo "🔍 Step 1: Testing database connection..."
node test-db-connection.js

if [ $? -eq 0 ]; then
    echo ""
    echo "🗃️ Step 2: Pushing database schema..."
    npm run db:push
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "🌱 Step 3: Seeding database with sample data..."
        npm run db:seed
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 SUCCESS! Your cloud database is ready!"
            echo ""
            echo "📋 Default login credentials:"
            echo "   Restaurant Owner: owner@restaurant.com / password123"
            echo "   Staff Member: staff@restaurant.com / staff123"
            echo ""
            echo "🔗 You can now run your app with: npm run dev"
            echo "🔍 View your data with: npm run db:studio"
        else
            echo "❌ Database seeding failed. Check the error above."
        fi
    else
        echo "❌ Schema push failed. Check your database connection."
    fi
else
    echo "❌ Database connection failed. Please check your DATABASE_URL."
fi