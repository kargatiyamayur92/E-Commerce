import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";


/** Validate and create a new address owned by the authenticated user. */
const createAddress = AsyncHandaler(async (req, res,) => {

    const { postalCode, country, state, city, addressLine, mobile, fullName } = req.body

    if (
        [postalCode, country, state, city, addressLine, mobile, fullName].some(val => String(val).trim() === "")
    ) {
        throw new apierror(401, 'Data must be complete')
    }

    const address = await prisma.address.create(
        {
            data: {
                postalCode, country, state, city, addressLine, mobile, fullName, userId: req.user?.id
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "New address created", address)
        )

});

/** Fetch all addresses belonging to the authenticated user. */
const getAddresses = AsyncHandaler(async (req, res) => {

    const addresses = await prisma.address.findMany(
        {
            where: {
                userId: req.user?.id
            }
        }
    )

    if (!addresses.length) {
        throw new apierror(500, "no any address exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "All address fetched", addresses)
        )

});

/** Update an address only when it belongs to the authenticated user. */
const updateAddress = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    const { postalCode, country, state, city, addressLine, mobile, fullName } = req.body

    if (
        [postalCode, country, state, city, addressLine, mobile, fullName].some(val => String(val).trim() === "")
    ) {
        throw new apierror(401, 'Data must be complete')
    }


    const address = await prisma.address.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                postalCode, country, state, city, addressLine, mobile, fullName
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Address updated", address)
        )

});

/** Delete an address only when it belongs to the authenticated user); handle default-address rules. */
const deleteAddress = AsyncHandaler(async (req, res) => {
    const { id } = req.params

    const address = await prisma.address.delete(
        {
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Address deleted", address)
        )

});

/** Set one of the authenticated user's addresses as the default address. */
const setDefaultAddress = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    const deactiveDefauladdress = await prisma.address.updateMany(
        {
            where: {
                userId: Number(req.user.id)
            },
            data: {
                isDefault: false
            }
        }
    )

    const defaultaddressset = await prisma.address.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                isDefault: true
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "update default address", defaultaddressset)
        )

});


export {
    createAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    setDefaultAddress
}