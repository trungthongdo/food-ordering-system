const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoute     = require('./routes/auth.route');
const productRoute  = require('./routes/product.route');
const cartRoute     = require('./routes/cart.route');
const orderRoute    = require('./routes/order.route');
const userRoute     = require('./routes/user.route');
const adminRoute    = require('./routes/admin.route');
const addressRoute  = require('./routes/address.route');
const wishlistRoute = require('./routes/wishlist.route');
const couponRoute   = require('./routes/coupon.route');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',      authRoute);
app.use('/api/products',  productRoute);
app.use('/api/cart',      cartRoute);
app.use('/api/orders',    orderRoute);
app.use('/api/users',     userRoute);
app.use('/api/admin',     adminRoute);
app.use('/api/addresses', addressRoute);
app.use('/api/wishlist',  wishlistRoute);
app.use('/api/coupons',   couponRoute);

app.get('/', (req, res) => res.json({ message: 'Food Ordering API đang chạy!' }));

module.exports = app;