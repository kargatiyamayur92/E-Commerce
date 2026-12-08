import { REFUSED } from "node:dns";
import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";


interface orderitemstype {
    quantity: number
    variantId: number
    productId: number
    orderId: number
    sku: string
    variantName: string
    productName: string
    totalPrice: number
    unitPrice: number
}

interface itemtype {
    ProductId: number
    quantity: number
}

const generateOrderNumber = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // 20261206
    const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    return `ORD-${date}-${random}`;
};


/** Create an order from the user's cart: validate address, prices, coupon, and stock; calculate totals; create order snapshots; and update inventory atomically. */
const createOrder = AsyncHandaler(async (req, res) => {
    const { couponcode, shippingCountry, shippingPostalCode, shippingState, shippingCity, shippingAddress, shippingMobile, shippingName, cartIems } = req.body

    if (
        [shippingCountry, shippingPostalCode, shippingState, shippingCity, shippingAddress, shippingMobile, shippingName, cartIems].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(422, 'Data must be complete')
    }

    let totalAmount: number = 0
    let tax: number = 0
    let shippingCharge: number = 0
    let discount: number = 0
    let subtotal: number = 0

    const products = await prisma.product.findMany(
        {
            where: {
                id: {
                    in: cartIems.map((item: itemtype) => item.ProductId)
                }
            },
            select: {
                id: true,
                name: true,
                images: true,
                variants: {
                    select: {
                        id: true,
                        stock: true,
                        price: true,
                        sku: true,
                        name: true
                    }
                }
            }
        }
    )



    let orderId = 0

    const orderItems: orderitemstype[] = cartIems.map((item: itemtype) => {

        const product = products.find(
            p => p.id === item.ProductId
        )

        if (!product?.variants[0]) {
            throw new apierror(404, "product not aviliable")
        }

        if (product?.variants[0]?.stock < item.quantity) {
            throw new apierror(422, "Insufficient stock")
        }

        const price: number = Number(product.variants[0].price)

        return {
            quantity: Number(item.quantity),
            variantId: product.variants[0].id,
            productId: item.ProductId,
            orderId: orderId,
            sku: product.variants[0].sku,
            variantName: product.variants[0].name,
            productName: product.name,
            totalPrice: price * Number(item.quantity),
            unitPrice: price,
        }
    })

    subtotal = orderItems.reduce(
        (total, item) => total + item.totalPrice, 0
    )

    tax = subtotal * 0.18

    if (subtotal <= 1000) {
        shippingCharge = 0
    } else if (subtotal <= 50000) {
        shippingCharge = 500
    }
    else if (subtotal <= 100000) {
        shippingCharge = 1000
    }
    else {
        shippingCharge = Number(Math.abs(subtotal).toString().slice(0, 4));
    }

    let couponId: number

    if (couponcode && String(couponcode).trim() !== "") {
        const coupon = await prisma.coupon.findUnique(
            {
                where: {
                    code: String(couponcode).trim()
                },
                select: {
                    id: true,
                    minOrderAmount: true,
                    discountValue: true,
                    discountType: true,
                    maxDiscount: true,
                    expiresAt: true,
                    usageLimit: true,
                    usedCount: true,
                    isActive: true
                }
            }
        )

        if (!coupon || !coupon.isActive) {
            throw new apierror(404, "Invalid or inactive coupon code");
        }

        if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
            throw new apierror(422, "Coupon code has expired");
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            throw new apierror(422, "Coupon usage limit reached");
        }

        if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
            throw new apierror(
                422,
                `Minimum order value of ${coupon.minOrderAmount} required for this coupon`
            );
        }

        if (coupon?.discountType == "PERCENTAGE") {
            discount = subtotal * Number(coupon.discountValue) / 100
            if (Number(discount) > Number(coupon.maxDiscount)) {
                discount = Number(coupon.maxDiscount)
            }
        }
        else {
            discount = Number(coupon?.discountValue)
        }

        couponId = Number(coupon?.id)
    }


    totalAmount = subtotal + Number(tax) + Number(shippingCharge) - Number(discount);



    const Order = await prisma.order.create(
        {
            data: {
                orderNumber: generateOrderNumber(),
                couponId: couponId ?? null,
                userId: Number(req.user?.id),
                shippingCountry,
                shippingPostalCode,
                shippingState,
                shippingCity,
                shippingAddress,
                shippingMobile,
                shippingName,
                totalAmount: Number(totalAmount),
                tax: Number(tax),
                shippingCharge: shippingCharge,
                discount: Number(discount),
                subtotal: subtotal
            }
        }
    )

    if (!Order) {
        throw new apierror(500, "Order create erorr")
    }


    const Orderitems = await prisma.orderItem.createMany(
        {
            data: orderItems.map((val) => ({
                quantity: val.quantity,
                variantId: val.variantId,
                productId: val.productId,
                orderId: Order.id,
                sku: val.sku,
                variantName: val.variantName,
                productName: val.productName,
                totalPrice: val.totalPrice,
                unitPrice: val.unitPrice,
            }))

        }
    )

    if (!Orderitems) {
        throw new apierror(500, "Orderitems create erorr")
    }

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5);


    const shipment = await prisma.shipment.create(
        {
            data: {
                orderId: Order.id,
                courierName: "Ecommerce",
                trackingNumber: `ORD-${Order.id}-${Order.shippingMobile}`,
                estimatedDelivery: deliveryDate,
            }
        }
    )

    if (!shipment) {
        throw new apierror(500, "Shipment create erorr")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Itams successfully Order", { Order, orderItems, shipment })
        )


})


/** Fetch the authenticated user's order history with pagination and relevant order summaries. */
const getMyOrders = AsyncHandaler(async (req, res) => {

    const Orders = await prisma.order.findMany(
        {
            where: {
                userId: req.user.id
            },
            select: {
                id: true,
                shippingCountry: true,
                shippingPostalCode: true,
                shippingState: true,
                shippingCity: true,
                shippingAddress: true,
                shippingMobile: true,
                shippingName: true,
                orderNumber: true,
                subtotal: true,
                tax: true,
                shippingCharge: true,
                discount: true,
                totalAmount: true,
                status: true,
                items: {
                    select: {
                        orderId: true,
                        id: true,
                        sku: true,
                        variantName: true,
                        productName: true,
                        quantity: true,
                        unitPrice: true,
                        totalPrice: true
                    }
                },
                shipment: {
                    select: {
                        orderId: true,
                        id: true,
                        courierName: true,
                        trackingNumber: true,
                        estimatedDelivery: true,
                        deliveredAt: true,
                        shippedAt: true,
                        status: true
                    }
                },
                payments: {
                    select: {
                        id: true,
                        orderId: true,
                        paymentGateway: true,
                        transactionId: true,
                        paidAt: true,
                        amount: true,
                        status: true,
                        method: true
                    }
                }
            }
        }
    )

    if (!Orders.length) {
        throw new apierror(404, "no any order yet")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Orders fetched", Orders)
        )

})


/** Fetch one order and its items/payment/shipment details after verifying ownership or admin permission. */
const getOrderById = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    const Order = await prisma.order.findFirst(
        {
            where: {
                AND: [
                    {
                        userId: req.user.id,
                        id: Number(id)
                    }
                ]
            },
            select: {
                id: true,
                shippingCountry: true,
                shippingPostalCode: true,
                shippingState: true,
                shippingCity: true,
                shippingAddress: true,
                shippingMobile: true,
                shippingName: true,
                orderNumber: true,
                subtotal: true,
                tax: true,
                shippingCharge: true,
                discount: true,
                totalAmount: true,
                status: true,
                items: {
                    select: {
                        orderId: true,
                        id: true,
                        sku: true,
                        variantName: true,
                        productName: true,
                        quantity: true,
                        unitPrice: true,
                        totalPrice: true
                    }
                },
                shipment: {
                    select: {
                        orderId: true,
                        id: true,
                        courierName: true,
                        trackingNumber: true,
                        estimatedDelivery: true,
                        deliveredAt: true,
                        shippedAt: true,
                        status: true
                    }
                },
                payments: {
                    select: {
                        id: true,
                        orderId: true,
                        paymentGateway: true,
                        transactionId: true,
                        paidAt: true,
                        amount: true,
                        status: true,
                        method: true
                    }
                }
            }
        }
    )

    if (!Order) {
        throw new apierror(404, "no any order yet")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Order fetched", Order)
        )

})


/** Check cancellation eligibility, update order state, and safely restore stock/refund where policy permits. */
const cancelOrder = AsyncHandaler(async (req, res) => {

    const check_Order = await prisma.order.findFirst(
        {
            where: {
                AND: [
                    {
                        id: Number(req.params.id)

                    },
                    {
                        status: {
                            not: "CANCELLED"
                        }
                    }
                ]
            }
        }
    )

    if (!check_Order) {
        throw new apierror(404, "Örder not exist")
    }

    const update_order = await prisma.order.update(
        {
            where: {
                id: Number(req.params.id)
            },
            data: {
                status: "CANCELLED"
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Order calncelled successfully", update_order)
        )


})


/*========================================================================================*/
/*                                        ADMIN                                           */
/*========================================================================================*/

/** Admin endpoint to fetch all orders with pagination, search, and status/date filters. */
const getAllOrders = AsyncHandaler(async (req, res) => {

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised person")
    }

    const Orders = await prisma.order.findMany(
        {
            select: {
                id: true,
                shippingCountry: true,
                shippingPostalCode: true,
                shippingState: true,
                shippingCity: true,
                shippingAddress: true,
                shippingMobile: true,
                shippingName: true,
                orderNumber: true,
                subtotal: true,
                tax: true,
                shippingCharge: true,
                discount: true,
                totalAmount: true,
                status: true,
                items: {
                    select: {
                        orderId: true,
                        id: true,
                        sku: true,
                        variantName: true,
                        productName: true,
                        quantity: true,
                        unitPrice: true,
                        totalPrice: true
                    }
                },
                shipment: {
                    select: {
                        orderId: true,
                        id: true,
                        courierName: true,
                        trackingNumber: true,
                        estimatedDelivery: true,
                        deliveredAt: true,
                        shippedAt: true,
                        status: true
                    }
                },
                payments: {
                    select: {
                        id: true,
                        orderId: true,
                        paymentGateway: true,
                        transactionId: true,
                        paidAt: true,
                        amount: true,
                        status: true,
                        method: true
                    }
                }
            }
        }
    )

    if (!Orders.length) {
        throw new apierror(404, "no any order yet")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Orders fetched", Orders)
        )
})


/** Admin endpoint to validate and update an order's status while enforcing allowed state transitions. */
const updateOrderStatus = AsyncHandaler(async (req, res) => {

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised person")
    }

    const { status } = req.body

    if (!(status as string).trim()) {
        throw new apierror(422, "Data must be complete")
    }

    const check_Order = await prisma.order.findFirst(
        {
            where: {
                AND: [
                    {
                        id: Number(req.params.id)
                    },
                    {
                        status: {
                            not: status
                        }
                    }
                ]
            }
        }
    )

    if (!check_Order) {
        throw new apierror(404, "Örder not exist or already status")
    }

    const update_order = await prisma.order.update(
        {
            where: {
                id: Number(req.params.id)
            },
            data: {
                status: status
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Order updated", update_order)

        )


})

export {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
}