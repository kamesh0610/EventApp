# EventBite Backend (Node.js + Express + MongoDB + Socket.IO)

A scalable backend API for EventBite marketplace connecting Customers and Event Managers.

## Tech
- Express, Mongoose, Socket.IO
- JWT Auth, Role-based access (customer, provider, admin)
- REST endpoints for auth, services, bookings, chat

## Quickstart
1. Copy env and install deps
```bash
cp .env.example .env
npm install
```
2. Start MongoDB (locally or set `MONGO_URI`)
3. Run dev server
```bash
npm run dev
```
4. Health check
```bash
curl http://localhost:4000/api/health
```

## Sample Endpoints
- POST `/api/auth/register` { name, email, phone, password, role?('provider'|'customer') }
- POST `/api/auth/login` { email, password }
- GET `/api/auth/me` (Authorization: Bearer <token>)
- GET `/api/services` (public)
- POST `/api/services` (provider) { title, price, description?, category? }
- POST `/api/bookings` (customer) { serviceId, eventDate, totalAmount, notes? }
- PATCH `/api/bookings/:id/status` (provider/admin or customer for cancel)
- GET `/api/chats/:peerId` (auth)
- POST `/api/chats/:peerId` (auth) { body }

## Socket.IO
- Connect with auth token: `io(url, { auth: { token: 'Bearer <jwt>' } })`
- Emit `chat:send` { to, body }
- Listen `chat:message` -> { conversationId, message }

## Tests
```bash
npm test
```

## Notes
- This scaffold uses email+password for initial auth; phone OTP can be added later via Firebase Auth/Twilio.
- QR code is generated when a booking is confirmed.