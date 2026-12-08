import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";

// Controller templates only: implement the business logic yourself.
// Add your authentication/authorization middleware in the route layer.

/** Fetch the authenticated user's wishlist with product details. */
const getWishlist = AsyncHandaler(async (req, res) => {

    const { id } = req.user

    const userWithWishlist = await prisma.wishlist.findMany({
        where: {
            userId: Number(id)
        },
        select: {
            id: true,
            userId: true,
            items: {
                select: {
                    id: true,
                    wishlistId: true,
                    productId: true,
                    product: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                            brand: true,
                            images: {
                                select: {
                                    id: true,
                                    url: true,
                                    alt: true,
                                    productId: true
                                }
                            },
                            variants: {
                                select: {
                                    id: true,
                                    sku: true,
                                    name: true,
                                    price: true,
                                    comparePrice: true,
                                    stock: true,
                                    productId: true,
                                }
                            },
                            category: {
                                select: {
                                    id: true,
                                    description: true,
                                    name: true
                                }
                            }
                        }
                    }
                }
            }
        },
    });

    if (!userWithWishlist.length) {
        throw new apierror(404, "No wishlist exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Wishlist fetched", userWithWishlist)
        )
})

/** Add a product to the authenticated user's wishlist while preventing duplicates. */
const addToWishlist = AsyncHandaler(async (req, res) => {

    const { id } = req.user

    const { productId } = req.params
    let wishlistId: Number | undefined
    const check_wishlist = await prisma.wishlist.findFirst(
        {
            where: {
                userId: Number(id),
                items: {
                    some: {
                        productId: Number(productId)
                    }
                }
            }
        }
    )

    if (check_wishlist) {
        throw new apierror(409, "product aleready exist in wishlist", check_wishlist)
    }

    const wishlist = await prisma.wishlist.findFirst(
        {
            where: {
                userId: Number(id)
            }
        }
    )

    if (wishlist) {
        wishlistId = Number(wishlist?.id)
    }

    if (!wishlistId) {
        const wishlist = await prisma.wishlist.create(
            {
                data: {
                    userId: id
                }
            }
        )
        wishlistId = wishlist.id
    }


    const wishlistIteam = await prisma.wishlistItem.create(
        {
            data: {
                productId: Number(productId),
                wishlistId: Number(wishlistId)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Wishlist create", wishlistIteam)
        )

})


/** Remove a product from the authenticated user's wishlist. */
const removeFromWishlist = AsyncHandaler(async (req, res) => {

    const { productId } = req.params

    const check_wishlist = await prisma.wishlist.findFirst(
        {
            where: {
                userId: Number(req.user?.id),
                items: {
                    some: {
                        productId: Number(productId)
                    }
                }
            }
        }
    )

    if (!check_wishlist) {
        throw new apierror(404, "Product is not exist in wishlist")
    }

    const delete_wishlistiteam = await prisma.wishlistItem.deleteMany(
        {
            where: {
                AND: [
                    {
                        wishlistId: Number(check_wishlist.id)

                    },
                    {
                        productId: Number(productId)
                    }
                ]
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Wishlist deleted", delete_wishlistiteam)
        )

})


/** Remove all items from the authenticated user's wishlist. */
const clearWishlist = AsyncHandaler(async (req, res) => {

    const check_wishlist = await prisma.wishlist.findFirst(
        {
            where: {
                userId: Number(req.user?.id)
            }
        }
    )

    if (!check_wishlist) {
        throw new apierror(404, "Product is not exist in wishlist")
    }

    const delete_wishlistiteam = await prisma.wishlistItem.deleteMany(
        {
            where: {
                wishlistId: Number(check_wishlist.id)
            }
        }
    )
    res
        .status(200)
        .json(
            new apiresponse(200, "Wishlist deleted", delete_wishlistiteam)
        )
})

export {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist
}