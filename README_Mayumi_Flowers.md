# Mayumi Flowers 🌸

Mayumi Flowers is a full-stack flower shop web application where customers can browse flower arrangements, manage their cart, place orders, and share product reviews. Administrators can manage products, categories, orders, and user accounts.

The project uses a React + Vite frontend and a Node.js + Express + MongoDB backend. The backend follows an MVC-style structure with separate models, controllers, routes, and middleware.

## Features

### Customer
- Register and log in with an account.
- Browse available flowers and arrangements.
- Search products and filter by category.
- Open a dedicated product details page.
- View product information, stock, images, and customer reviews.
- Submit one review per product, including a 1–5 star rating and comment.
- Edit or delete their own reviews.
- Add products to a cart and update quantities.
- View and update their profile.
- Check out using saved profile information, with the option to enter a different recipient and delivery address.
- Place orders and select a supported payment method.

### Administrator
- Access the admin dashboard.
- Create, update, and archive products.
- Upload product images as files instead of entering image URLs. Uploaded images are stored as Base64 data in MongoDB.
- View archived products, restore them, or permanently delete them.
- Manage product categories.
- View and manage orders and order statuses.
- View registered users and delete user accounts, subject to the backend's account-protection rules.

### Product reviews
- Product reviews are visible to visitors.
- Authenticated users can submit reviews.
- A database unique index enforces one review per user for each product.
- Review authors can update or remove their own reviews.
- Review results include the average rating and pagination information.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Image upload | Multer (memory storage), Base64 data URI stored in MongoDB |
| Development | Nodemon, ESLint |

## Project Structure

```text
mayumi-flowers/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Request handling and business logic
│   ├── middleware/      # Authentication and role authorization
│   ├── models/          # Mongoose schemas
│   ├── router/          # Express API routes
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/  # Shared UI, Admin, Product details, etc.
│   │   ├── lib/         # API helper functions
│   │   ├── pages/       # Cart, Checkout, Profile
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Requirements

Install the following before running the project:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (use a current LTS release compatible with the installed Vite version)
- npm (included with Node.js)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas cluster
- Optionally, [MongoDB Compass](https://www.mongodb.com/products/tools/compass) to inspect the database

## Clone the Repository

If you have not downloaded the project yet, clone your GitHub repository:

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` with your GitHub username and repository name.

If you already cloned the repository and want to get the latest changes:

```bash
git pull origin main
```

If your default branch has a different name, replace `main` with that branch name. Commit or stash local changes before pulling if Git reports that they would conflict.

## Backend Setup

Open a terminal at the project root:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory by copying `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mayumi_flowers
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Configuration:
- `PORT`: Port used by the Express API.
- `MONGODB_URI`: MongoDB connection string. The example uses a local database named `mayumi_flowers`.
- `JWT_SECRET`: A private, long, random secret used to sign and verify authentication tokens. Do not commit this value to GitHub.
- `CLIENT_URL`: Frontend origin allowed by the backend CORS configuration. Multiple origins can be comma-separated.

For MongoDB Atlas, replace the local `MONGODB_URI` with your Atlas connection string. Ensure your Atlas network access and database user permissions allow the connection.

Start the backend:

```bash
npm run dev
```

The API should start at `http://localhost:5000`. Check `http://localhost:5000/`; a successful response contains an API-running message and `status: "ok"`.

For a normal start without Nodemon, use:

```bash
npm start
```

## Frontend Setup

Open a **second terminal** from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Set the API URL in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Vite will print the local development URL, normally `http://localhost:5173`.

Keep both terminal windows running while using the application:
- Terminal 1: backend API
- Terminal 2: frontend development server

## Create an Administrator Account

Public registration creates customer accounts by design. It does not allow a visitor to choose the `admin` role.

To create the first administrator for local development:

1. Start the application.
2. Register a normal account through the website.
3. Open the `mayumi_flowers` database in MongoDB Compass.
4. Open the `users` collection.
5. Find the account you just registered.
6. Edit its `role` field from `customer` to `admin`.
7. Save the document, then log out and log back in.

The user document should contain:

```json
{
  "role": "admin"
}
```

Do not expose an unrestricted admin-registration endpoint. In a deployed system, administrator privileges should only be granted through a controlled process.

## Product Image Uploads

When an administrator creates or updates a product, the frontend sends the selected image as a `multipart/form-data` file field named `image`.

The backend currently:
- Accepts JPG, PNG, WEBP, and GIF files.
- Limits each uploaded image to 5 MB.
- Uses Multer memory storage.
- Converts the uploaded file into a Base64 data URI.
- Stores the data URI in the product's existing `images` array in MongoDB.

This avoids requiring a separate image-hosting service for local development. Base64 images increase MongoDB document size, however. For a production store with many or large images, consider object storage or an image-hosting service.

## API Overview

All API routes are mounted under `/api`.

| Resource | Endpoint | Access |
|---|---|---|
| Register | `POST /api/users/register` | Public |
| Login | `POST /api/users/login` | Public |
| Current user profile | `GET /api/users/me` | Authenticated |
| Update profile | `PATCH /api/users/me` | Authenticated |
| List users | `GET /api/users` | Admin |
| Delete user | `DELETE /api/users/:id` | Admin |
| List available products | `GET /api/products` | Public |
| Get product details | `GET /api/products/:id` | Public |
| Create product | `POST /api/products` | Admin |
| Update product | `PATCH /api/products/:id` | Admin |
| Archive product | `DELETE /api/products/:id` | Admin |
| List archived products | `GET /api/products/admin/archived` | Admin |
| Restore product | `PATCH /api/products/:id/restore` | Admin |
| Permanently delete product | `DELETE /api/products/:id/permanent` | Admin |
| List categories | `GET /api/categories` | Public |
| Manage categories | `/api/categories` | Admin for write operations |
| Cart operations | `/api/cart` | Authenticated |
| Orders | `/api/orders` | Authenticated; admin routes are role-restricted |
| Payments | `/api/payments` | Authenticated; payment status update is admin-only |
| List product reviews | `GET /api/reviews/product/:productId` | Public |
| Submit product review | `POST /api/reviews/product/:productId` | Authenticated |
| Edit own review | `PATCH /api/reviews/:reviewId` | Review owner |
| Delete own review | `DELETE /api/reviews/:reviewId` | Review owner |

Authenticated requests use a bearer token:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

For request bodies and response formats, refer to the corresponding route and controller files in `backend/router/` and `backend/controllers/`.

## Useful Commands

**Backend (`backend/`):**

```bash
npm install
npm run dev
npm start
```

**Frontend (`frontend/`):**

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

## Important Notes

- Do not commit `.env` files, credentials, database connection strings, or JWT secrets.
- The backend `.env.example` and frontend `.env.example` are templates; create your own local `.env` files.
- The backend uses JWT authentication with a seven-day token expiration.
- Product archive is a soft-delete operation: it sets `isAvailable` to `false` and retains the product document.
- Permanent product deletion removes its cart references and reviews. Historical order item details are retained while the deleted product reference is cleared.
- User deletion also removes that user's cart. Review and order cleanup for deleted users is not implemented as a complete account-erasure workflow.
- The payment module records payment method and payment status in the application. The current project does not include a live payment gateway integration.
- This project is intended as a learning and development application. Review security, validation, deployment configuration, image storage, and payment integration before using it in production.

## License

No license has been specified yet. Add a `LICENSE` file if you intend to distribute or reuse this project under a particular open-source license.
