import type { Request, Response } from "express";
import AsyncHandaler from "../utils/AsyncHandaler.js";
import apierror from "../utils/apierror.js";
import bcrypt from 'bcrypt'
import prisma from '../config/index.js'
import apiresponse from "../utils/apiresponse.js";
import jwt from 'jsonwebtoken'
import nodemailer from "nodemailer";
import { Redis } from "ioredis";

const cookie_option = {
  httpOnly: true,
  secure: false,
  path: '/',
  sameSite: "lax"

}

function Login_Count(email: string): string {
  return `Login_count:${email}`
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
const redis = new Redis('redis://localhost:6379')

const generateAccesstoken = async (id: number) => {

  try {
    const user = await prisma.user.findFirst(
      {
        where: {
          id
        }
      }
    )

    const access_token = await jwt.sign(
      {
        id: user?.id,
        email: user?.email,
        mobile: user?.mobile,
        role: user?.role
      },
      process.env.JWT_SECRATE as string,
      {
        expiresIn: (process.env.JWT_EXPIRE_IN || "1h") as string
      } as jwt.SignOptions
    )
    return access_token
  } catch (error) {

    if (error instanceof Error) {
      return error
    }
  }
}

const register = AsyncHandaler(async (req: Request, res: Response) => {
  // TODO: Implement this controller.
  const { mobile, password, email, name, role, adminPass } = req.body
  let isAdmin: boolean = false

  if (role === "ADMIN") {
    if (adminPass !== process.env.ADMIN_ACCOUNT_REGISTER_SECRATE) {
      throw new apierror(401, "Unauthorized access")
    }
    isAdmin = true
  }

  if (
    [mobile, password, email, name].some(val => String(val).trim() === "")
  ) {
    throw new apierror(400, "Data must be complete")
  }

  const check = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { mobile }
      ]
    }
  });

  if (check) {
    throw new apierror(409, "Aleready user exist this email of mobile")
  }

  const hashPass = await bcrypt.hash(password, 12)

  const user = await prisma.user.create(
    {
      data: {
        mobile, password: hashPass, email, name, role: isAdmin ? "ADMIN" : "USER"
      }
    }
  )

  res
    .status(200)
    .json(
      new apiresponse(200, `${isAdmin ? "ADMIN" : "USER"} register successfully`, user)
    )



});

/** Find the user by email, verify the password, create an authentication token/session, and set the authentication cookie if using cookies. */
const login = AsyncHandaler(async (req: Request, res: Response) => {

  const { mobileOremail, password, role } = req.body

  let Attempt = await redis.get(Login_Count(mobileOremail));

  console.log(Attempt)

  if (Number(Attempt) > Number(process.env.LOGIN_ATTEMPT)) {
    let ttl = await redis.ttl(Login_Count(mobileOremail))
    throw new apierror(401, `You cross your login attempts, try after ${formatTime(ttl)} minuts`)
  }

  if (
    [mobileOremail, password].some(val => String(val).trim() === "" || val == undefined)
  ) {
    throw new apierror(400, "Data must be complete")
  }

  const user = await prisma.user.findFirst(
    {
      where: {
        OR: [
          {
            email: mobileOremail
          },
          {
            mobile: mobileOremail
          }
        ]
      }
    }
  )

  if (!user) {
    throw new apierror(404, "User account not exist, please create first")
  }

  let compair = await bcrypt.compare(password, user.password)

  if (!compair) {

    let Login_Attempt = await redis.get(Login_Count(mobileOremail))

    await redis.set(Login_Count(mobileOremail), Number(Login_Attempt) ? Number(Login_Attempt) + 1 : 1, 'EX', 600)

    if (Number(Login_Attempt) >= 3) {
      throw new apierror(401, `you have only ${Number(Number(process.env.Login_Attempt) - Number(Login_Attempt))} attempt`)
    }

    throw new apierror(401, "Unauthorised access")
  }

  const access_token = await generateAccesstoken(user.id)

  if (!access_token) {
    throw new apierror(500, "Accesstoken create un-successful")
  }

  await redis.set(Login_Count(mobileOremail), 0)
  res
    .status(200)
    .cookie("ACCESS_TOKEN", access_token, cookie_option)
    .json(
      new apiresponse(200, "Login successfully")
    )


});

/** Invalidate the session/token where applicable and clear the authentication cookie. */
const logout = AsyncHandaler(async (req, res) => {
  res
    .status(200)
    .clearCookie("ACCESS_TOKEN", cookie_option)
    .json(
      new apiresponse(200, "Logout successfully")
    )
})

/** Return the currently authenticated user's profile using the identity attached by authentication middleware. */
const getMe = AsyncHandaler(async (req, res) => {

  const decode = req.user;

  if (!decode) {
    throw new apierror(403, "Forbidden")
  }

  const user = await prisma.user.findFirst(
    {
      where: {
        id: decode?.id
      },
      select: {
        id: true,
        name: true,
        mobile: true,
        email: true,
      }
    }
  )

  if (!user) {
    throw new apierror(401, "Unauthorised access")
  }

  res
    .status(200)
    .json(
      new apiresponse(200, "User datail fetched", user)
    )

})

const send_otp = AsyncHandaler(async (req, res) => {
  res
    .status(200)
    .json(
      new apiresponse(200, "OTP send on your email")
    )
})

/** Verify the current password, validate the new password, hash it, and update the stored password. */
const changePassword = AsyncHandaler(async (req, res) => {

  const { email, password } = req.body

  let hashPass = await bcrypt.hash(password, 12)

  let response = await prisma.user.update(
    {
      data: {
        password: hashPass
      },
      where: {
        email: email
      }
    }
  )

  if (!response) {
    throw new apierror(500, "Server error")
  }

  res
    .status(200)
    .json(
      new apiresponse(200, "Password updated")
    )

})

export {
  register,
  login,
  logout,
  getMe,
  send_otp,
  changePassword
}