# Furniture Shop - Full Stack Application Specification

## 1. Project Overview

**Project Name:** Furniture Shop
**Type:** Full-stack E-commerce Web Application
**Core Functionality:** Online furniture store with customer-facing store, admin dashboard, inventory management, and payment processing
**Target Users:** Customers (browse/buy furniture), Staff (manage inventory/orders), Admins (full system control)

---

## 2. Technology Stack

### Backend
- **Framework:** Laravel 10.x
- **Database:** MySQL (SQL)
- **Authentication:** JWT ( tymon/jwt-auth)
- **API:** RESTful JSON API

### Frontend
- **Framework:** React 18+ with Vite
- **Routing:** React Router v6
- **State Management:** Context API + Zustand
- **HTTP Client:** Axios
- **Styling:** Tailwind CSS

### Payment
- **Provider:** Stripe (Test Mode)

---

## 3. Database Schema

### Tables

**users**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR(255) | Full name |
| email | VARCHAR(255) | Unique email |
| password | VARCHAR(255) | Hashed bcrypt |
| role | ENUM('customer', 'staff', 'admin') | User role |
| phone | VARCHAR(20) | Contact number |
| address | TEXT | Shipping address |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**categories**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR(255) | Category name |
| slug | VARCHAR(255) | URL slug |
| description | TEXT | Category description |
| image | VARCHAR(255) | Image URL |
| parent_id | BIGINT (FK) | Self-referencing for subcategories |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**products**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR(255) | Product name |
| slug | VARCHAR(255) | URL slug |
| description | TEXT | Product description |
| price | DECIMAL(10,2) | Sale price |
| cost_price | DECIMAL(10,2) | Supplier cost |
| stock_quantity | INT | Available stock |
| min_stock_alert | INT | Low stock threshold |
| sku | VARCHAR(100) | Stock keeping unit |
| images | JSON | Array of image URLs |
| category_id | BIGINT (FK) | Category relationship |
| is_active | BOOLEAN | Visibility flag |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**orders**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| order_number | VARCHAR(50) | Unique order number |
| user_id | BIGINT (FK) | Customer relationship |
| status | ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') | Order status |
| subtotal | DECIMAL(10,2) | Items total |
| tax | DECIMAL(10,2) | Tax amount |
| shipping_cost | DECIMAL(10,2) | Shipping fee |
| total | DECIMAL(10,2) | Final total |
| shipping_address | TEXT | Delivery address |
| payment_method | VARCHAR(50) | Payment type |
| payment_status | ENUM('pending', 'paid', 'failed', 'refunded') | Payment state |
| stripe_payment_id | VARCHAR(255) | Stripe transaction ID |
| notes | TEXT | Order notes |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**order_items**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| order_id | BIGINT (FK) | Order relationship |
| product_id | BIGINT (FK) | Product relationship |
| quantity | INT | Quantity ordered |
| unit_price | DECIMAL(10,2) | Price at time of order |
| subtotal | DECIMAL(10,2) | Line total |
| created_at | TIMESTAMP | |

**carts**
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT (PK) | Auto-increment |
| user_id | BIGINT (FK) | User relationship (nullable for guests) |
| session_id | VARCHAR(100) | Session for guest carts |
| product_id | BIGINT (FK) | Product relationship |
| quantity | INT | Quantity in cart |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## 4. API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login (returns JWT)
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - List all products (with pagination, filters)
- `GET /api/products/{slug}` - Get single product
- `POST /api/products` - Create product (admin/staff)
- `PUT /api/products/{id}` - Update product (admin/staff)
- `DELETE /api/products/{id}` - Delete product (admin)

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/{slug}` - Get category with products
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/{id}` - Update category (admin)
- `DELETE /api/categories/{id}` - Delete category (admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update/{id}` - Update cart item quantity
- `DELETE /api/cart/remove/{id}` - Remove cart item
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `GET /api/orders` - List user's orders
- `GET /api/orders/{id}` - Get order details
- `POST /api/orders` - Create new order
- `PUT /api/orders/{id}/status` - Update order status (staff/admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/products` - Manage products
- `GET /api/admin/orders` - Manage orders
- `GET /api/admin/inventory` - Inventory overview

### Stripe
- `POST /api/payment/create-intent` - Create payment intent
- `POST /api/payment/webhook` - Stripe webhook handler

---

## 5. Frontend Pages & Features

### Customer Store
- **Home** - Hero banner, featured products, categories
- **Products** - Grid with filters (category, price range, sort)
- **Product Detail** - Images, description, add to cart
- **Cart** - View/edit cart items
- **Checkout** - Shipping info, payment (Stripe)
- **My Orders** - Order history, status tracking
- **Login/Register** - Authentication forms

### Admin Dashboard
- **Dashboard** - Sales stats, recent orders, low stock alerts
- **Products** - CRUD for products
- **Categories** - CRUD for categories
- **Orders** - View/manage all orders, update status
- **Customers** - View customer list
- **Inventory** - Stock levels, low stock alerts

### Staff Features
- Same as admin but cannot delete categories/products

---

## 6. Security Requirements

- Passwords hashed with bcrypt
- JWT tokens with 60-minute expiry
- Role-based access control (RBAC)
- Input validation on all endpoints
- CORS configured for frontend origin
- Stripe webhook signature verification

---

## 7. Acceptance Criteria

1. User can register, login, and view profile
2. User can browse products by category
3. User can search and filter products
4. User can add products to cart
5. User can checkout with Stripe (test mode)
6. User can view order history
7. Admin can create/edit/delete products
8. Admin can view all orders and update status
9. Staff can manage orders (not delete products)
10. Low stock alerts shown in admin dashboard