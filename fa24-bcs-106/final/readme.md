
# Web Technologies Lab Final

**Name:** Shifa e zahra 
**Registration Number:** FA24-BCS-106

## Personal Numbers

- N = 6
- P = 9 products
- Q = 4 maximum quantity per product
- T = Rs. 600 free shipping threshold

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- EJS
- express-session
- connect-flash

## How to Run

1. Run `npm install`
2. Create `.env` with:
   - MONGO_URI
   - SESSION_SECRET
   - PORT=3000
3. Run `npm run seed`
4. Run `npm start`

## Routes

| Method | Route | Purpose |
|---|---|---|
| GET | / | Homepage |
| GET | /products/:id | Product details |
| POST | /cart/add/:id | Add product |
| GET | /cart | View cart |
| POST | /cart/update/:id | Update quantity |
| POST | /cart/remove/:id | Remove product |
| POST | /cart/clear | Clear cart |

## Middleware

- Session middleware
- Flash middleware
- Cart count and flash locals middleware
- Custom request logger
- 404 handler
- Error handler

## Files Changed

- app.js
- seed.js
- models/Product.js
- routes/productRoutes.js
- routes/cartRoutes.js
- views/index.ejs
- views/product.ejs
- views/cart.ejs
- views/404.ejs
- views/500.ejs
- views/partials/header.ejs
- views/partials/footer.ejs
- public/style.css
- package.json
- .env.example

## AI Tools

ChatGPT was used for coding assistance and debugging.
