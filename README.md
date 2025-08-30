# 🍽️ Restaurant QR Code Ordering System

A modern, full-stack QR code-based ordering system for restaurants built with Next.js 15, TypeScript, and Tailwind CSS.

## 🌟 Features

### For Restaurant Owners
- **🏪 Restaurant Management**: Complete restaurant profile setup
- **📋 Menu Management**: Categories, items, variations, and pricing
- **🗂️ Table Management**: QR code generation for each table
- **📊 Order Management**: Real-time order tracking and processing
- **👨‍🍳 Kitchen Display**: Dedicated kitchen view for order preparation
- **💳 Payment Integration**: Razorpay payment gateway configuration
- **📈 Analytics Dashboard**: Sales reports and performance metrics
- **⚙️ Settings**: Complete restaurant configuration including operating hours

### For Customers
- **📱 QR Code Scanning**: Instant menu access via table QR codes
- **🛒 Shopping Cart**: Add items with customizations
- **💳 Secure Checkout**: Online payment processing
- **📱 Order Tracking**: Real-time order status updates
- **⭐ Feedback System**: Rate and review orders
- **📄 Order History**: View past orders and receipts

### Technical Features
- **📱 PWA Support**: Offline functionality and app-like experience
- **🔒 Secure Authentication**: JWT-based authentication system
- **🔄 Real-time Updates**: Live order status synchronization
- **📊 Database Integration**: PostgreSQL with Prisma ORM
- **🎨 Modern UI**: Orange/Green theme with responsive design
- **🚀 Performance Optimized**: Fast loading and smooth interactions

## 🛠️ Technology Stack

- **Frontend**: React 19.1.0, Next.js 15.5.2, TypeScript
- **Styling**: Tailwind CSS v4 with custom design system
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js + JWT
- **State Management**: React Context API
- **QR Codes**: html5-qrcode, react-qr-code
- **Icons**: Heroicons
- **Payments**: Razorpay integration
- **Deployment**: Vercel

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL database (or Supabase)
- npm/yarn/pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/restaurant-qr-ordering.git
   cd restaurant-qr-ordering
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure your environment variables:
   ```bash
   DATABASE_URL="postgresql://username:password@localhost:5432/restaurant_qr_ordering"
   NEXTAUTH_SECRET="your-nextauth-secret"
   JWT_SECRET="your-jwt-secret"
   NEXTAUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

4. **Database Setup**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
restaurant-qr-ordering/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # Restaurant dashboard
│   │   ├── menu/              # Customer menu pages
│   │   └── orders/            # Order management
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # Base UI components
│   │   ├── customer/         # Customer-facing components
│   │   └── restaurant/       # Restaurant dashboard components
│   ├── contexts/             # React Context providers
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utilities and configurations
│   └── styles/               # Global styles
├── prisma/                   # Database schema and migrations
├── public/                   # Static assets
└── docs/                     # Documentation
```

## 🔧 Key Features Configuration

### Razorpay Payment Gateway
1. Go to **Dashboard → Settings → Payments**
2. Enable Razorpay integration
3. Configure API keys (Test/Live mode)
4. Set webhook URL and secret

### QR Code Generation
- Tables automatically generate unique QR codes
- QR codes link to: `your-domain.com/menu/{restaurantId}/{tableNumber}`
- Printable QR code views available

### Menu Management
- Hierarchical category structure
- Item variations and options
- Pricing with tax calculation
- Availability management

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Connect your GitHub repository to Vercel
   - Configure environment variables
   - Deploy with one click

3. **Database Setup**
   - Use Supabase for production database
   - Run migrations: `npx prisma db push`

### Environment Variables for Production
```bash
DATABASE_URL="postgresql://postgres..."
NEXTAUTH_SECRET="production-secret-64-chars"
JWT_SECRET="production-jwt-secret-64-chars"
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXT_PUBLIC_APP_URL="https://your-domain.vercel.app"
```

## 🔒 Security Features

- JWT-based authentication
- Input validation on all forms
- SQL injection protection via Prisma
- CORS configuration
- Environment variable protection

## 📱 PWA Features

- Offline menu browsing
- App-like installation
- Background sync for orders
- Push notifications (configurable)

## 🧪 Testing

```bash
# Run tests
npm test

# Build for production
npm run build

# Start production server
npm start
```

## 📊 API Endpoints

### Public Endpoints
- `GET /api/public/restaurants/[id]/menu` - Menu data
- `POST /api/orders` - Place order

### Protected Endpoints
- `GET /api/restaurants/[id]/orders` - Restaurant orders
- `POST /api/restaurants/[id]/categories` - Add menu category
- `PUT /api/restaurants/[id]/tables/[tableId]` - Update table

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Wiki](https://github.com/yourusername/restaurant-qr-ordering/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/restaurant-qr-ordering/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/restaurant-qr-ordering/discussions)

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Inventory management
- [ ] Staff scheduling
- [ ] Customer loyalty program
- [ ] Integration with delivery platforms

---

**Built with ❤️ for the restaurant industry**