
class apiresponse<T> {
    message: string;
    statusCode: number;
    data?: T
    success: boolean

    constructor(statusCode: number, message: string, data?: T) {
        this.statusCode = statusCode
        this.message = message
        if (data) {
            this.data = data
        }
        this.success = statusCode < 400
    }

}

export default apiresponse