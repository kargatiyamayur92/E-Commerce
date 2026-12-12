
import { Redis } from "ioredis";
import AsyncHandaler from "../utils/AsyncHandaler.js";
import nodemailer from "nodemailer";
import apierror from "../utils/apierror.js";
import prisma from "../config/index.js";
import apiresponse from "../utils/apiresponse.js";

const redis = new Redis('redis://localhost:6379')

const transporter = nodemailer.createTransport({
    service: "gmail",
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, 
    },
});

function otpkey(email: string): string {
    return `otp:${email}`
}

function OTP_Count(email: string): string {
    return `otpcount:${email}`
}


const sendotpemail = async (to: string) => {

    try {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const mailOption = {
            from: process.env.SMTP_USER,
            to: to,
            subject: "Reset password for Ecommerce app",
            text: `Don't share otp anyware your otp is : ${otp} 
                This OTP valid only 1 Minut`
        }
        
        let response = await transporter.sendMail(mailOption)
       
        await redis.set(otpkey(to), otp, 'EX', 60)
        let otp_limit = await redis.get(OTP_Count(to))
       
        await redis.set(OTP_Count(to), otp_limit ? otp_limit + 1 : 1, 'EX', 600)

        return response

    } catch (error) {
        if (error instanceof Error) {
            throw new apierror(500, error.message)
        }
    }

}


const sendotp = AsyncHandaler(async (req, res, next) => {
    const { email } = req.body

    if (!email) {
        throw new apierror(403, "Forbidden")
    }

    const user = await prisma.user.findFirst(
        {
            where: {
                email
            }
        }
    )

    if (!user) {
        throw new apierror(404, "User not found")
    }

    const otpcount = await redis.get(OTP_Count(email))

    if (otpcount && Number(otpcount) > Number(process.env.OTP_LIMIT)) {
        throw new apierror(401, "Your OTP limit is over")
    }

    let response = await sendotpemail(String(email).trim())

    if (!response) {
        return res
            .status(500)
            .json(
                new apierror(500, "OTP email sent un-successful")
            )
    }

    next()

})

const sendotpForregister = AsyncHandaler(async (req, res, next) => {
    const { email } = req.body

    if (!email) {
        throw new apierror(403, "Forbidden")
    }

    const user = await prisma.user.findFirst(
        {
            where: {
                email
            }
        }
    )

    if (user) {
        throw new apierror(409, "User aleready exist")
    }

    const otpcount = await redis.get(OTP_Count(email))

    if (otpcount && Number(otpcount) > Number(process.env.OTP_LIMIT)) {
        throw new apierror(401, "Your OTP limit is over")
    }

    let response = await sendotpemail(String(email).trim())

    if (!response) {
        return res
            .status(500)
            .json(
                new apierror(500, "OTP email sent un-successful")
            )
    }

    next()

})

const OTPVerify = AsyncHandaler(async (req, res, next) => {
    const { email, otp } = req.body

    if (!email) {
        throw new apierror(403, "Forbidden")
    }

    let saved_otp = await redis.get(otpkey(email))

    if (saved_otp !== otp) {
        return res
            .status(200)
            .json(
                new apierror(409, "OTP dose not match")
            )
    }

    next()

})

export { sendotp, OTPVerify, sendotpForregister }