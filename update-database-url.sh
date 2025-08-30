#!/bin/bash

echo "📝 Update Database URL Helper"
echo "============================="
echo ""
echo "Please paste your Supabase connection string here:"
echo "(It should start with: postgresql://postgres...)"
echo ""
read -p "Database URL: " DATABASE_URL

if [ -z "$DATABASE_URL" ]; then
    echo "❌ No URL provided. Exiting."
    exit 1
fi

# Backup current .env
cp .env .env.backup

# Update DATABASE_URL in .env file
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=\"$DATABASE_URL\"|" .env
else
    # Linux
    sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"$DATABASE_URL\"|" .env
fi

echo "✅ Database URL updated in .env file"
echo "📝 Backup saved as .env.backup"
echo ""
echo "🔄 Testing connection..."
node test-db-connection.js