import prisma from "../config/index.js";
import { DiscountType } from "../generated/prisma/enums.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";



const createCoupon = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const { useLimit, description, code, expiresAt, maxDiscount, minOrderAmount, discountValue, discountType } = req.body

    if (
        [useLimit, description, code, expiresAt, maxDiscount, minOrderAmount, discountValue, discountType].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(409, "Data must be complete")
    }

    const [day, month, year] = expiresAt.split('-');
    const formattedExpiry = new Date(`${year}-${month}-${day}T23:59:59.999Z`);

    const check = await prisma.coupon.findFirst(
        {
            where: {
                code: code
            }
        }
    )

    if (check) {
        throw new apierror(409, "Already coupon code exist")
    }

    const coupon = await prisma.coupon.create({
        data: {
            code,
            description,
            discountType: (discountType === "PERCENTAGE") ? "PERCENTAGE" : "FIXED",
            discountValue: Number(discountValue),
            minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
            maxDiscount: maxDiscount ? Number(maxDiscount) : null,
            usageLimit: useLimit ? Number(useLimit) : null,
            expiresAt: formattedExpiry,
        },
    });

    res
        .status(200)
        .json(
            new apiresponse(200, " A Coupon created", coupon)
        )

});

/** Admin endpoint to list coupons with pagination and active/expired filters. */
const getCoupons = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const coupons = await prisma.coupon.findMany(
        {
            select: {
                isActive: true,
                usedCount: true,
                usageLimit: true,
                id: true,
                description: true,
                code: true,
                expiresAt: true,
                maxDiscount: true,
                minOrderAmount: true,
                discountType: true,
                discountValue: true
            }
        }
    )

    if (!coupons.length) {
        throw new apierror(404, "No any coupon exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "All coupons fetched", coupons)
        )

});

/** Check coupon existence, active dates, usage limits, minimum order amount, and applicable discount. */
const validateCoupon = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    const { orderAmount, code } = req.body

    const coupon = await prisma.coupon.findFirst(
        {
            where: {
                code,
                isActive: true
            },
            select: {
                isActive: true,
                usedCount: true,
                usageLimit: true,
                id: true,
                description: true,
                code: true,
                expiresAt: true,
                maxDiscount: true,
                minOrderAmount: true,
                discountType: true,
                discountValue: true
            }
        }
    )

    if (!coupon) {
        throw new apierror(404, "Invalid coupon code")
    }

    if (coupon.usedCount >= Number(coupon.usageLimit)) {
        throw new apierror(409, "Coupon code limit exit")
    }

    if (Number(coupon.expiresAt) < Date.now()) {
        throw new apierror(409, "Coupon code is expired")
    }

    if (orderAmount < Number(coupon.minOrderAmount)) {
        throw new apierror(400, `Must minimum order is ${coupon.minOrderAmount}`)
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Coupon validatation", coupon)
        )


});

/** Admin endpoint to update coupon rules after validating the new values. */
const updateCoupon = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const { id } = req.params

    const { useLimit, description, code, expiresAt, maxDiscount, minOrderAmount, discountValue, discountType } = req.body

    if (
        [useLimit, description, code, expiresAt, maxDiscount, minOrderAmount, discountValue, discountType].some(val => String(val).trim() === "")
    ) {
        throw new apierror(409, "Data must be complete")
    }

    const [day, month, year] = expiresAt.split('-');
    const formattedExpiry = new Date(`${year}-${month}-${day}T23:59:59.999Z`);

    const check = await prisma.coupon.findFirst(
        {
            where: {
                code: code
            }
        }
    )

    if (!check) {
        throw new apierror(404, "Invalid coupon code")
    }

    const updateCoupon = await prisma.coupon.update({
        where: {
            id: Number(id)
        },
        data: {
            code,
            description,
            discountType: (discountType === "PERCENTAGE") ? "PERCENTAGE" : "FIXED",
            discountValue: Number(discountValue),
            minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
            maxDiscount: maxDiscount ? Number(maxDiscount) : null,
            usageLimit: useLimit ? Number(useLimit) : null,
            expiresAt: formattedExpiry,
        },
    });


    res
        .status(200)
        .json(
            new apiresponse(200, 'Coupon updated', updateCoupon)
        )


});

/** Admin endpoint to deactivate or delete a coupon while preserving order history. */
const deleteCoupon = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const { id } = req.params

    const check = await prisma.coupon.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check) {
        throw new apierror(404, "Invalid coupon code")
    }

    const delete_coupon = await prisma.coupon.delete(
        {
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Coupon deleted", delete_coupon)
        )


});

export {
    createCoupon,
    getCoupons,
    validateCoupon,
    updateCoupon,
    deleteCoupon,
};

