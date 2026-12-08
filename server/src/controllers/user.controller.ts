import AsyncHandaler from "../utils/AsyncHandaler.js";
import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import fs from "node:fs/promises";
import path from "node:path";

// Controller templates only: implement the business logic yourself.
// Add your authentication/authorization middleware in the route layer.

/** Fetch and return the authenticated user's profile. */
const getProfile = AsyncHandaler(async (req, res) => {

    const profile = await prisma.user.findFirst(
        {
            where: {
                id: Number(req.user.id)
            },
            select: {
                id: true,
                name: true,
                email: true,
                mobile: true,
                role: true,
                isActive: true,
                image: true
            }
        }
    )

    if (!profile) {
        throw new apierror(404, "Profile not found")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Profile fetched", profile)
        )

})

/** Validate and update editable profile fields for the authenticated user. */
const updateProfile = AsyncHandaler(async (req, res) => {

    const { name } = req.body

    if (name.trim() == "" || name == undefined) {
        throw new apierror(422, "Data must be complete")
    }

    const profile = await prisma.user.update(
        {
            where: {
                id: Number(req.user.id)
            },
            data: {
                name
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Profile updated", profile)
        )


})

const updateProfileImage = AsyncHandaler(async (req, res) => {

    const file = req.file

    if (!file?.filename) {
        throw new apierror(404, "File not found")
    }

    const check_profile = await prisma.user.findFirst(
        {
            where: {
                id: Number(req.user.id)
            }
        }
    )

    if (!check_profile) {
        throw new apierror(404, "user not found")
    }

    const imageUrl = check_profile?.image;

    if (imageUrl?.trim()) {
        if (!imageUrl) {
            throw new apierror(404, "Profile image not found");
        }

        const pathname = new URL(imageUrl).pathname;
        const imageName = path.basename(decodeURIComponent(pathname));

        const imageFullPath = path.join(
            process.cwd(),
            "src",
            "public",
            "images",
            imageName
        );

        try {
            await fs.access(imageFullPath);
            await fs.unlink(imageFullPath);
        } catch (error: any) {
            if (error.code === "ENOENT") {
                throw new apierror(404, "Image file does not exist");
            }

            throw new apierror(500, "File delete error");
        }
    }

    const profile = await prisma.user.update(
        {
            where: {
                id: Number(req.user.id)
            },
            data: {
                image: `http://localhost:${process.env.PORT}/public/images/${req.file?.filename}`
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Profile image updated", profile)
        )


})


/** Deactivate the authenticated user's account according to the application's account policy. */
const deactivateAccount = AsyncHandaler(async (req, res) => {

    const user = await prisma.user.update(
        {
            where: {
                id: Number(req.user.id)
            },
            data: {
                isActive: false
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Profile deactivated", user)
        )


})


export {
    getProfile,
    updateProfile,
    updateProfileImage,
    deactivateAccount
}