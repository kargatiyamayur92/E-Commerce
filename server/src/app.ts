import express from 'express'
import cookiParser from 'cookie-parser'
import adminRouter from './routes/admin.routes.js'
import authRouter from './routes/auth.routes.js'
import CategoryRouter from './routes/category.routes.js'
import addressRouter from './routes/address.routes.js'
import couponRouter from './routes/coupon.routes.js'
import ProductRouter from './routes/product.routes.js'
import WishlistRouter from './routes/wishlist.routes.js'
import cartRouter from './routes/cart.routes.js'
import reviewRouter from './routes/review.routes.js'
import orderRouter from './routes/order.routes.js'
import paymentRouter from './routes/payment.routes.js'
import userRouter from './routes/user.routes.js'
import path from 'path'
import cors from 'cors'


const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookiParser())
app.use('/public', express.static(path.join(process.cwd(), 'src', 'public')));

app.use(cors(
    {
        origin: process.env.CLIENT_URL,
        credentials: true
    }
))

app.use('/admin', adminRouter)
app.use('/auth', authRouter)
app.use('/user', userRouter)
app.use('/category', CategoryRouter)
app.use('/address', addressRouter)
app.use('/coupon', couponRouter)
app.use('/product', ProductRouter)
app.use('/wishlist', WishlistRouter)
app.use('/cart', cartRouter)
app.use('/review', reviewRouter)
app.use('/order', orderRouter)
app.use('/payment', paymentRouter)

const PORT: number = Number(process.env.PORT) || 3000

app.listen(PORT, "0.0.0.0", () => {
    console.log("Server running at 3000 port")
})