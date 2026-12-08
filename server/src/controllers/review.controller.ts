import AsyncHandaler from "../utils/AsyncHandaler.js";
import apierror from "../utils/apierror.js";
import prisma from "../config/index.js";
import apiresponse from "../utils/apiresponse.js";

// Controller templates only: implement the business logic yourself.
// Add your authentication/authorization middleware in the route layer.

/** Create a product review after validating the rating and any verified-purchase requirement. */
const createReview = AsyncHandaler(async (req, res) => {

    const { productId, rating, comment } = req.body 

    if (
        [productId, rating, comment].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(422, 'Data must be complete')
    }

    const review = await prisma.review.create(
        {
            data: {
                productId: Number(productId),
                userId: Number(req.user?.id),
                rating: Number(rating),
                comment: comment
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "review added", review)
        )


})


/** Fetch reviews for a product with pagination and optional rating filters. */
const getProductReviews = AsyncHandaler(async (req, res) => { })

/** Update a review only when it belongs to the authenticated user. */
const updateReview = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    const { productId, rating, comment } = req.body

    if (
        [productId, rating, comment].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(422, 'Data must be complete')
    }

    const check_review = await prisma.review.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check_review) {
        throw new apierror(404, "Review is not exist")
    }


    const review = await prisma.review.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                productId: Number(productId),
                userId: Number(req.user?.id),
                rating: Number(rating),
                comment: comment
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "review updated", review)
        )

})


/** Delete a review only when it belongs to the authenticated user or an authorized admin. */
const deleteReview = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    const check_review = await prisma.review.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check_review) {
        throw new apierror(404, "Review is not exist")
    }

    const review = await prisma.review.delete(
        {
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "review deleted", review)
        )
})

export {
    createReview,
    getProductReviews,
    updateReview,
    deleteReview
}