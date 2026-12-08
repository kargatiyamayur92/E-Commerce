
class apierror<T> extends Error {
    message: string;
    statusCode: number;
    data?: T
    success: boolean

    constructor(statusCode: number, message: string, data?: T) {
        super(message)
        this.statusCode = statusCode
        this.message = message
        if (data) {
            this.data = data
        }
        this.success = statusCode < 400
    }

}

export default apierror