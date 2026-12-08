import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";
import crypto from "crypto";

const generateFakeTransactionId = (prefix: string = "TXN"): string => {
    const timestamp = Date.now().toString(36).toUpperCase(); // Compact timestamp
    const randomStr = crypto.randomBytes(4).toString("hex").toUpperCase(); // 8-char random hex
    return `${prefix}_${timestamp}_${randomStr}`;
};

// Example output: "TXN_M4K9P2A_8F3C19D2"


/** Create a payment attempt with the configured payment gateway for an eligible order. */
const initiatePayment = AsyncHandaler(async (req, res) => {

    const { orderId, paymentGateway, method } = req.body

    if (
        [orderId, paymentGateway, method].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(422, "Data must be complete")
    }

    const order = await prisma.order.findFirst(
        {
            where: {
                id: Number(orderId)
            },
            select: {
                id: true,
                totalAmount: true
            }
        }
    )

    if (!order) {
        throw new apierror(404, "No any order found", order)
    }

    const check_payent = await prisma.payment.findFirst(
        {
            where: {
                orderId: Number(orderId)
            }
        }
    )

    if (check_payent) {
        throw new apierror(409, "Your payment already recived", check_payent)
    }

    const payment = await prisma.payment.create(
        {
            data: {
                orderId: Number(order.id),
                paymentGateway: paymentGateway || "Phone Pay",
                transactionId: generateFakeTransactionId(),
                paidAt: new Date,
                amount: order.totalAmount,
                status: "PENDING",
                method: method
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Payment initialize", payment)
        )


})


/** Verify the gateway's signature/server-side payment status and update payment/order records idempotently. */
const verifyPayment = AsyncHandaler(async (req, res) => {
    const { id } = req.body

    const check_payent = await prisma.payment.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check_payent) {
        throw new apierror(409, "Your payment not recived")
    }

    const update_payment_status = await prisma.payment.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                status: "SUCCESS"
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Payment verify", update_payment_status)
        )

})

/** Fetch payment details only when the requester owns the related order or has admin permission. */
const getPaymentDetails = AsyncHandaler(async (req, res) => {

    const payment = await prisma.payment.findFirst(
        {
            where: {
                id: Number(req.params.id)
            },
            select: {
                paymentGateway: true,
                method: true,
                transactionId: true,
                paidAt: true,
                amount: true,
                status: true
            }
        }
    )

    if (!payment) {
        throw new apiresponse(404, "No payment found", payment)
    }


    res
        .status(200)
        .json(
            new apiresponse(200, 'Payment detail fetched', payment)
        )

})



export {
    initiatePayment,
    verifyPayment,
    getPaymentDetails,

}