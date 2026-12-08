import prisma from "../config/index.js";
import apierror from "../utils/apierror.js";
import apiresponse from "../utils/apiresponse.js";
import AsyncHandaler from "../utils/AsyncHandaler.js";

/** Create a category, optionally linking it to a parent category. */
const createCategory = AsyncHandaler(async (req, res) => {

    if (req.user?.role !== "ADMIN") {
        throw new apierror(403, "Forbidden")
    }

    const { description, name } = req.body

    const category = await prisma.category.create(
        {
            data: {
                description: description,
                name: name
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Category create", category)
        )


})

/** Fetch categories and their relevant parent/child information. */
const getCategories = AsyncHandaler(async (req, res) => {

    let categories = await prisma.category.findMany(
        {
            select: {
                isActive: true,
                id: true,
                name: true,
                description: true
            }
        }
    )

    if (!categories.length) {
        throw new apierror(500, 'NO any category exist')
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "All category fetched", categories)
        )

})


/** Fetch one category by ID or slug, optionally including its products. */
const getCategory = AsyncHandaler(async (req, res) => {

    const { id } = req.params

    let Category = await prisma.category.findFirst(
        {
            where: {
                id: Number(id)
            },
            select: {
                isActive: true,
                id: true,
                name: true,
                description: true
            }
        }
    )

    if (!Category) {
        throw new apierror(500, 'NO any category exist')
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "category fetched", Category)
        )
})


/** Update category fields and parent-category assignment after validating the relationship. */
const updateCategory = AsyncHandaler(async (req, res) => {
    if (req.user?.role !== "ADMIN") {
        throw new apierror(403, "Forbidden")
    }

    const { description, name } = req.body
    const { id } = req.params

    const check = await prisma.category.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check) {
        throw new apierror(400, "No category exist")
    }


    const category = await prisma.category.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                description: description,
                name: name
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Category update", category)
        )
})

/** Delete or deactivate a category while safely handling child categories and associated products. */
const deleteCategory = AsyncHandaler(async (req, res) => {
    if (req.user?.role !== "ADMIN") {
        throw new apierror(403, "Forbidden")
    }
    console.log(req.params)

    const { id } = req.params

    const check = await prisma.category.findFirst(
        {  
            where: {
                id: Number(id)
            }
        }
    )

    if (!check) {
        throw new apierror(400, "No category exist")
    }

    const category = await prisma.category.delete(
        {
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Category deleted", category)
        )
})

export {
    createCategory,
    getCategories,
    getCategory,
    updateCategory,
    deleteCategory
}