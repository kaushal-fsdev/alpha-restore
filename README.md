# Alpha Restore: website, repair booking and admin dashboard

Shop: **Alpha Restore**, D-26, Nishan Residency, New Ranip, Ahmedabad 382470
Phone: **9773062152**

## What is inside

```
alpha-restore/
├── database.sql          MySQL tables + sample products, banners, ads, settings
├── server/               Node.js + Express API (port 5000)
│   ├── .env.example      copy to .env and fill in
│   └── src/              routes, auth, uploads, database helper
└── client/               React + Vite + Tailwind site (port 5173)
    └── src/
        ├── pages/        storefront pages
        └── pages/admin/  admin dashboard
```

## Features

- Home page with hero, scrolling advertisement bar (editable in admin), banners, categories, featured products
- Shop with categories, search, price filter, sorting, pagination, product pages and reviews
- Cart, checkout with coupon codes, pickup or home delivery, UPI payment, optional Razorpay online payment, no cash on delivery
- Customer registration and login (JWT, passwords hashed), order history, repair history
- Repair booking (mobile or laptop, brand, model, problem, IMEI, pickup or shop visit, date) with a unique repair ID
- Repair status tracking with the 7 stages: Booking Received, Device Received, Under Diagnosis, Repair in Progress, Waiting for Parts, Repair Completed, Delivered
- Sell Your Old Device form with up to 4 photos
- Admin dashboard: sales, orders, products and photos, categories, stock and prices, payment status, repairs, customers, device enquiries, ads, banners, discounts, reviews, reports (with CSV download), settings, staff accounts with role-based access (admin and staff)
- Everything changed in the admin appears on the website straight away, because the website reads from the database

## Requirements

- Windows 10 or 11
- **Node.js 18 or newer** (LTS) from https://nodejs.org
- **MySQL 8** (MySQL Installer from https://dev.mysql.com/downloads/installer/) or XAMPP/WAMP with MySQL
- **VS Code** from https://code.visualstudio.com

## Setup on Windows with VS Code

### 1. Open the project
1. Unzip `alpha-restore.zip` to a folder, for example `C:\Projects\alpha-restore`.
2. In VS Code: **File → Open Folder** and choose `alpha-restore`.
3. Open a terminal: **Terminal → New Terminal** (it opens in PowerShell).

### 2. Create the database
Option A (command line). Replace the password with the one you set for MySQL:

```powershell
cd C:\Projects\alpha-restore\server
copy .env.example .env
```

Edit `server\.env` (see step 3), then run:

```powershell
npm install
npm run db:setup
```

Option B (MySQL Workbench or phpMyAdmin): open `database.sql` and run the whole file.

### 3. Configure the server
Open `server\.env` in VS Code and set:

- `DB_PASSWORD` to your MySQL root password
- `JWT_SECRET` to a long random text. Generate one with:
  ```powershell
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` only if you want online card and UPI payments. Leave them empty for UPI-only.

### 4. Install and run the server
In the terminal:

```powershell
cd C:\Projects\alpha-restore\server
npm install
npm run dev
```

You should see `Alpha Restore server running on http://localhost:5000`.

### 5. Install and run the website
Open a second terminal (the **+** button in the terminal panel):

```powershell
cd C:\Projects\alpha-restore\client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 6. Log in to the admin
Go to **http://localhost:5173/admin**

- Email: `admin@alpharestore.local`
- Password: `Admin@12345`

**Change this password straight away:** Admin → Settings → Change your password.

Then, in Admin → **Settings**, set your **UPI ID** (customers pay to it) and check the phone, WhatsApp and address details.

## Using the admin

| Task | Where |
|---|---|
| See sales and pending repairs | Dashboard |
| Add, edit, delete products; upload photos; stock and prices | Products |
| Product groups | Categories |
| Confirm, pack, ship or cancel orders; mark payment received | Orders |
| Update repair status, estimate, final bill; message the customer | Repairs |
| Offer a price for a customer's old device | Device enquiries |
| Scrolling ad text | Scrolling ads |
| Home page promotional banners | Home banners |
| Discount codes | Discounts |
| Approve customer reviews | Reviews |
| Sales and repair reports | Reports |
| Shop details, delivery charge, UPI ID | Settings |
| Staff logins (can handle orders and repairs, not prices or settings) | Staff |

WhatsApp buttons open a ready message on the customer's phone. The customer's number is in the order or repair.

## Production (going live)

1. In `client`, run `npm run build`. This creates `client\dist`.
2. In `server\.env`, set `CLIENT_URL` to your real domain and `NODE_ENV=production`.
3. Run `npm start` in `server`. The server serves the website and the API on one address (port 5000). Put it behind a domain and HTTPS (for example with a hosting provider or Nginx and Let's Encrypt).
4. Update `client/index.html` and `client/public/robots.txt` with your domain.

## Notes

- Uploaded photos are stored in `server\uploads`. Back up this folder with the database.
- The sample products are for testing. Edit or delete them in Admin → Products.
- Keep `.env` private. Never upload it to GitHub.
- Cash on delivery is turned off, as requested.
- Service areas: repair pickup in Ahmedabad and Gandhinagar; second-hand sales across India.

## Troubleshooting

- **"JWT_SECRET is missing"**: create `server\.env` from `.env.example` and set `JWT_SECRET`.
- **"Database setup failed"**: check `DB_USER`, `DB_PASSWORD` and that MySQL is running.
- **Website shows "Cannot reach the server"**: the server terminal must be running (`npm run dev` in `server`).
- **Port already in use**: change `PORT` in `server\.env`. The Vite site proxies to port 5000; update `client/vite.config.js` to match.
