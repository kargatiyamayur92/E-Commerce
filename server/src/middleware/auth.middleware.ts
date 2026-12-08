import cookie from 'cookie';
import jwt from 'jsonwebtoken'
import apierror from "../utils/apierror.js";
import 'express';
import type { NextFunction, Request, Response } from "express";
import prisma from '../config/index.js';

declare global {
    namespace Express {
        interface Request {
            user: {}
        }
    }
}


const auth = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const token = await req.cookies?.ACCESS_TOKEN || (req.headers.cookie ? cookie.parse(req.headers.cookie as string).ACCESS_TOKEN : undefined)
        if (!token) {
            res.json(
                new apierror(401, "Unauthorised access")
            )
        }

        let verify = await jwt.verify(token, process.env.JWT_SECRATE as string)

        if (!verify) {
            res.json(
                new apierror(401, "Unauthorised access")
            )
        }

        const user = await prisma.user.findFirst(
            {
                where: {
                    id: Number(verify.id)
                },
                select: {
                    isActive: true
                }
            }
        )

        if (!user?.isActive) {
            res.json(
                new apierror(401, "Account is deactivated")
            )
        }

        req.user = verify

        next()
    } catch (error) {

    }
}

export default auth