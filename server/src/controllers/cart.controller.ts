import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";

/** Fetch the authenticated user's cart with variant and product details. */
const getCart = AsyncHandaler(async (req, res) => {

    const { id } = req.user

    const userCartList = await prisma.cart.findMany({
        where: {
            userId: Number(id)
        },
        select: {
            id: true,
            userId: true,
            items: {
                select: {
                    id: true,
                    cartId: true,
                    variantId: true,
                    quantity: true,
                    variant: {
                        select: {
                            id: true,
                            sku: true,
                            name: true,
                            price: true,
                            comparePrice: true,
                            stock: true,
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
                                            alt: true,
                                            url: true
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
                }
            }
        },
    });

    if (!userCartList.length) {
        throw new apierror(404, "No cart iteams exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "cart iteams fetched", userCartList)
        )

})

/** Validate the requested variant and available stock, then add it or update its cart quantity. */
const addToCart = AsyncHandaler(async (req, res) => {

    const { id } = req.user

    const { variantId, quantity } = req.body

    let CartId: Number | undefined
    const check_cartlist = await prisma.cart.findFirst(
        {
            where: {
                userId: Number(id),
                items: {
                    some: {
                        variant: {
                            id: Number(variantId)
                        }
                    }
                }
            }
        }
    )

    if (check_cartlist) {
        throw new apierror(409, "product aleready exist in cartiteams", check_cartlist)
    }

    const cart = await prisma.cart.findFirst(
        {
            where: {
                userId: Number(id)
            }
        }
    )

    if (cart) {
        CartId = Number(cart?.id)
    }

    if (!CartId) {
        const cart = await prisma.cart.create(
            {
                data: {
                    userId: id
                }
            }
        )
        CartId = cart.id
    }


    const cartIteam = await prisma.cartItem.create(
        {
            data: {
                variantId: Number(variantId),
                cartId: Number(CartId),
                quantity: Number(quantity)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "cartieams create", cartIteam)
        )

})

/** Update the quantity of a cart item owned by the authenticated user. */
const updateCartItem = AsyncHandaler(async (req, res) => {

    const { quantity, cartIteamId } = req.body

    const cartIteam = await prisma.cartItem.update(
        {
            where: {
                id: Number(cartIteamId)
            },
            data: {
                quantity: Number(quantity)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "cartiteam updated", cartIteam)
        )

})

/** Remove one cart item belonging to the authenticated user. */
const removeCartItem = AsyncHandaler(async (req, res) => {
    const { itemId } = req.params

    const check_cart = await prisma.cart.findFirst(
        {
            where: {
                userId: Number(req.user?.id),
                items: {
                    some: {
                        variantId: Number(itemId)
                    }
                }
            }
        }
    )

    if (!check_cart) {
        throw new apierror(404, "Product is not exist in cartiteams")
    }

    const delete_cartiteam = await prisma.cartItem.deleteMany(
        {
            where: {
                AND: [
                    {
                        cartId: Number(check_cart.id)

                    },
                    {
                        variantId: Number(itemId)
                    }
                ]
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "cartitem deleted", delete_cartiteam)
        )
})

/** Remove all items from the authenticated user's cart. */
const clearCart = AsyncHandaler(async (req, res) => {

    const check_cartlist = await prisma.cart.findFirst(
        {
            where: {
                userId: Number(req.user?.id)
            }
        }
    )

    if (!check_cartlist) {
        throw new apierror(404, "Product is not exist in cartitems")
    }

    const delete_cartiteam = await prisma.cartItem.deleteMany(
        {
            where: {
                cartId: Number(check_cartlist.id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "cartitems deleted", delete_cartiteam)
        )
})


export {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
}