# ShopHub: eCommerce Platform

A full stack eCommerce platform built with HTML, CSS (Tailwind), vanilla JavaScript, JSON Server and JSON Server Auth. It simulates an online marketplace where users list and buy products, admins moderate the platform, and guests browse approved products.

## Screenshots

### Home page

![Home page](screenshots/home-page.png)

### My Products: adding a product

![Add product](screenshots/add-products.png)

### My Orders

![My orders](screenshots/my-orders.png)

### Admin dashboard

**Users**

![Dashboard users](screenshots/dashboard-users.png)

**Products**

![Dashboard products](screenshots/dashboard-products.png)

**Orders**

![Dashboard orders](screenshots/dashboard-orders.png)

## Features

### Guest (no login)

- Browse approved products only
- Search products by text
- Filter by category and sort by price

### Registered user

- Register and log in (JSON Server Auth), and log out
- **Sell:** create products (title, description, category, price, stock, Base64 image), edit them, and see the orders placed on each product
- **Buy:** buy products from other sellers through a mock payment confirmation dialog, then see a purchase confirmation
- View order history
- Banned users cannot log in

### Admin

- View all users, ban and unban them
- View all products, approve, reject or delete them
- View all orders
- Admins are sent to the dashboard after login

## Tech stack

| Layer           | Technology                                   |
| --------------- | -------------------------------------------- |
| Frontend        | HTML5, Tailwind CSS (CDN), JavaScript (ES6+) |
| Mock API        | JSON Server 0.17.4                           |
| Authentication  | JSON Server Auth                             |
| Version control | Git and GitHub                               |

## Getting started

### Requirements

- [Node.js](https://nodejs.org/)
- VS Code with the **Live Server** extension (or any static file server)

### Installation

```bash
git clone <your-repository-url>
cd <project-folder>
npm install
```

### Run the backend

```bash
npm start
```

This runs `json-server-auth db.json --port 3000`, and the API is available at `http://localhost:3000`. Keep this terminal open.

### Run the frontend

Open the project in VS Code, right click `index.html`, and choose **Open with Live Server**.

> Tip: JSON Server rewrites `db.json` on every change, which makes Live Server reload the page. Add this to your VS Code settings to avoid it:
>
> ```json
> "liveServer.settings.ignoreFiles": ["**/db.json", ".vscode/**", "node_modules/**"]
> ```

### Create an admin account

Registration always creates a normal user. To make an admin:

1. Register a new account in the app.
2. Open `db.json` and change that user's `"role"` from `"user"` to `"admin"`.
3. Restart `npm start`, then log in with that account.

## Project structure

```
.
├── index.html            Home page (guest and user browsing, buying)
├── login.html
├── register.html
├── my-products.html      Registered user: manage own products
├── my-orders.html        Registered user: order history
├── dashboard.html        Admin dashboard
├── db.json               Database (users, products, orders)
├── package.json
└── js-files/
    ├── api.js            API_URL and shared product helpers
    ├── auth.js           register, login, logout, session, role check
    ├── orders.js         create order, payment dialog, order queries
    ├── admin.js          admin API functions
    ├── navbar.js         role-based navbar
    ├── products.js       home page logic
    ├── login.js
    ├── register.js
    ├── my-products.js
    ├── my-orders.js
    └── dashboard.js
```

## API endpoints used

| Purpose                             | Request                                             |
| ----------------------------------- | --------------------------------------------------- |
| Register                            | `POST /register`                                    |
| Log in                              | `POST /login`                                       |
| Browse approved products            | `GET /products?isApproved=true`                     |
| Search                              | `GET /products?isApproved=true&q=...`               |
| Filter and sort                     | `GET /products?category=...&_sort=price&_order=asc` |
| Create product                      | `POST /products`                                    |
| Update product                      | `PATCH /products/:id`                               |
| Delete product                      | `DELETE /products/:id`                              |
| My products                         | `GET /products?sellerId=:id`                        |
| Orders of a product                 | `GET /orders?productId=:id`                         |
| Place an order                      | `POST /orders`                                      |
| Order history                       | `GET /orders?userId=:id`                            |
| All users, products, orders (admin) | `GET /users`, `GET /products`, `GET /orders`        |
| Ban or unban a user                 | `PATCH /users/:id` with `isActive`                  |
| Approve or reject a product         | `PATCH /products/:id` with `isApproved`             |

## Data model (`db.json`)

```json
{
  "users": [
    {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "password": "<hashed>",
      "role": "user",
      "isActive": true
    }
  ],
  "products": [
    {
      "id": 1,
      "title": "Smart Watch",
      "description": "Water resistant smart watch",
      "category": "electronics",
      "image": "data:image/png;base64,...",
      "sellerId": 1,
      "price": 150,
      "stock": 25,
      "isApproved": false
    }
  ],
  "orders": [
    { "id": 1, "productId": 1, "userId": 2, "quantity": 1, "totalAmount": 150 }
  ]
}
```

## How it works

- **Roles:** `guest` (no session), `user` and `admin`. The session returned by JSON Server Auth is stored in `localStorage`, and each protected page calls `checkRoleAccess()`.
- **New products** are created with `isApproved: false` and only appear on the home page after an admin approves them.
- **Buying:** the buy button opens a mock payment dialog with a quantity selector. After confirming, an order is created and the product's stock is reduced.
- **Payments are mock only.** No payment data is collected or processed.
- **Images** are converted to Base64 in the browser and stored inside the product, with a 500 KB limit.

## Known limitations

This project uses a mock backend, so some things are intentionally simple:

- Role checks happen in the browser only. The API itself does not enforce roles or permissions, so someone who knows the endpoints could call them directly.
- `GET /users` returns every user, including password hashes, because JSON Server has no field-level protection.
- A ban is checked when a user logs in. An already logged-in user stays logged in until they log out.
- Stock is reduced by a second request after the order is saved, so two simultaneous purchases could oversell a product.
- Editing a product does not reset its approval status.
- There is no shopping cart. Each purchase is a single product with a quantity.

## Author

Karim Mahmoud
