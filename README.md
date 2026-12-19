# Guitar Haven: premium guitar and accessories store

Stack: React (Vite) + Tailwind CSS on the client; Node.js + Express + MongoDB (Mongoose) on the server; JWT authentication.

## Run it

Needs Node 18+ and a running MongoDB (local or Atlas).

```bash
# 1. API
cd server
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm install
npm run seed              # sample products + admin and demo customer
npm run dev               # http://localhost:5000

# 2. Website (new terminal)
cd client
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev               # http://localhost:5173
```

Logins after seeding:
- Admin: admin@guitarhaven.com / Admin@123 (change this before deploying)
- Customer: customer@guitarhaven.com / Customer@123

## How the requirements map to the code

- Admin-only product, stock, order and customer management: `server/routes/admin.js` (every route behind `protect` + `adminOnly`; role is read from the database).
- Wishlist and cart are stored on each user in MongoDB (`server/routes/user.js`), so they persist across logout and login.
- Checkout (`server/routes/orders.js`) rebuilds the order from the server-side cart, takes prices and stock from the database, reserves stock atomically and always creates the order with payment status Pending. Choosing "Online" never marks an order paid.
- Payment gateway: none is wired in. Add your gateway's callback/webhook to set `paymentStatus` to Paid, or let the admin verify payments from the Orders tab (COD orders become Paid automatically when marked Delivered).
- Background music: a soft plucked-guitar loop synthesised in the browser (`SoundToggle.jsx`). It starts only when the visitor clicks the music button, so there is no autoplay and no audio file to host.
- Photos: seeded products use an illustrated guitar until real photos exist. Upload images (or paste URLs) in Admin > Products > Edit.
- Currency is BDT (৳); free delivery over ৳50,000, otherwise ৳120. Change `server/routes/orders.js` and `client/src/constants.js` together.

## Folder layout

```
server/  config, models (User, Product, Order), middleware/auth.js, routes, seed.js, uploads/
client/  src/{components,context,pages}, Tailwind config, Vite config
```
