# 🔗 Supabase Database Connection Guide

## Step-by-Step Instructions

### 1. Open Your Supabase Project
- Go to: `https://hmjzceapvceankdqbzjl.supabase.co`
- Make sure you're logged in

### 2. Navigate to Database Settings
```
Dashboard → Settings (⚙️) → Database
```

### 3. Find the Connection String
- Scroll down to **"Connection string"** section
- Look for **"URI"** tab (not "Psql" or others)
- Copy the full connection string

### 4. Your Connection String Should Look Like:
```
postgresql://postgres.hmjzceapvceankdqbzjl:[YOUR_PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

### 5. Replace [YOUR_PASSWORD]
- Replace `[YOUR_PASSWORD]` with the database password you set when creating the project
- Example: If your password is `mySecretPass123`, it becomes:
```
postgresql://postgres.hmjzceapvceankdqbzjl:mySecretPass123@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

### 6. Update Your .env File
- Open `/Users/ahad/Documents/Restorent-qr-code/.env`
- Replace the `DATABASE_URL` line with your connection string:
```
DATABASE_URL="postgresql://postgres.hmjzceapvceankdqbzjl:YOUR_ACTUAL_PASSWORD@aws-0-us-east-1.pooler.supabase.com:6543/postgres"
```

## ⚠️ Important Notes:
- Don't use the project URL (https://...)
- Use the PostgreSQL connection string (postgresql://...)
- Include your actual password, not [YOUR_PASSWORD]
- Keep the quotes around the connection string

## 🧪 Test Your Connection
After updating, run:
```bash
node test-db-connection.js
```