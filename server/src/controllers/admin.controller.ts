import AsyncHandaler from "../utils/AsyncHandaler.js";
import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";

// Controller templates only: implement the business logic yourself.
// Add your authentication/authorization middleware in the route layer.

/** Return admin dashboard metrics such as users, products, orders, sales, and revenue for a defined period. */
const getDashboardStats = AsyncHandaler(async (req, res) => {

    const { period = "30d", startDate, endDate } = req.query

    let start = new Date()
    const end = endDate ? new Date(endDate) : new Date()
    end.setHours(23, 59, 59, 999)

    if (startDate) {
        start = new Date(startDate)
    } else {
        const daysMap = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
        const days = daysMap[period] || 30;
        start.setDate(start.getDate() - days);
    }

    start.setHours(0, 0, 0, 0)


    const newUsers = await prisma.user.count(
        {
            where: {
                createdAt: {
                    gte: start
                }
            }
        }
    );

    const totalUsers = await prisma.user.count();

    const newOrders = await prisma.order.count(
        {
            where: {
                createdAt: {
                    gte: start
                }
            }
        }
    );
    const totalOrders = await prisma.order.count();

    const totalProducts = await prisma.product.count()

    const orders = await prisma.order.findMany({
        where: {
            createdAt: {
                gte: start,
                lte: end
            }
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
    });

    const revenue = await prisma.$queryRaw`
       SELECT  COALESCE(SUM(o."totalAmount"), 0) AS "totalRevenue" FROM "Order" O INNER JOIN "Payment" P ON O.id=P."orderId" WHERE P.status='SUCCESS'  AND o."createdAt" >= ${start} AND o."createdAt" <= ${end} 
    `;


    const bestSellingProducts = await prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: {
            quantity: true
        },
        orderBy: {
            _sum: {
                quantity: "desc"
            }
        },
        take: 10
    });

    if (!newUsers || !totalOrders || !newOrders || !totalOrders || !totalProducts || !orders || !revenue || !bestSellingProducts) {
        throw new apierror(404, "Calculation error")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Dashboard details",
                {
                    newUsers,
                    totalUsers,
                    newOrders,
                    totalOrders,
                    totalProducts,
                    orders,
                    revenue,
                    bestSellingProducts
                }

            )
        )

})


/** Admin endpoint to list users with pagination, search, and status/role filters. */
const getAllUsers = AsyncHandaler(async (req, res) => {

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const users = await prisma.user.findMany(
        {
            select: {
                id: true,
                name: true,
                email: true,
                mobile: true,
                role: true,
                isActive: true
            }
        }
    )

    if (!users.length) {
        throw new apierror(404, "users not found")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "users fetched", users)
        )
})


/** Change a user's role after authorization and self-escalation safeguards. */
const updateUserRole = AsyncHandaler(async (req, res) => {

    const user = await prisma.user.update(
        {
            where: {
                id: Number(req.params.id)
            },
            data: {
                role: "ADMIN"
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "User role updated", user)
        )
})


/** Return low-stock and out-of-stock product variants for inventory monitoring. */
const getInventoryReport = AsyncHandaler(async (req, res) => {

    const products = await prisma.product.findMany(
        {
            select: {
                id: true,
                brand: true,
                description: true,
                name: true,
                status: true,
                category: {
                    select: {
                        id: true,
                        image: true,
                        name: true,
                        description: true
                    }
                },
                images: {
                    select: {
                        id: true,
                        alt: true,
                        url: true
                    }
                },
                variants: {
                    select: {
                        id: true,
                        stock: true,
                        name: true,
                        sku: true,
                        comparePrice: true,
                        price: true,
                        attributes: true
                    }
                }
            }
        }
    )

    if (!products.length) {
        throw new apierror(404, "No any product exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Products fetched", products)
        )


})

const ToggleUserActive = AsyncHandaler(async (req, res) => {

    if (req.user?.role !== "ADMIN") {
        throw new apierror(403, "Unauthorised access")
    }

    const { isActive } = req.body

    const id = req.params?.id

    if (!id) {
        throw new apierror(404, "Id not found")
    }

    const user = await prisma.user.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!user) {
        throw new apierror(404, "User not found")
    }

    const update_isActive = await prisma.user.update(
        {
            data: {
                isActive: isActive ? true : false
            },
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, `${update_isActive.name} Account is ${update_isActive.isActive ? "Activated" : "De-Activated"} `, update_isActive)
        )

})


export {
    getDashboardStats,
    getAllUsers,
    updateUserRole,
    getInventoryReport,
    ToggleUserActive
}
