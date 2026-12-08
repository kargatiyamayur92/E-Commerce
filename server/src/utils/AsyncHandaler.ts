import type { RequestHandler } from "express"
import apierror from "./apierror.js"


const AsyncHandaler = (fn: RequestHandler): RequestHandler => async (req, res, next) => {
    try {
        await fn(req, res, next)
    } catch (error: unknown) {
        if (error instanceof apierror) {
            res
                .status(error.statusCode)
                .json(
                    {
                        success: error.success,
                        message: error.message,
                        data: error.data
                    }
                )
        }
        else if (error instanceof Error) {
            res
                .status(500)
                .json(
                    {
                        success: false,
                        message: error.message,
                    }
                )
        }
    }
}

export default AsyncHandaler