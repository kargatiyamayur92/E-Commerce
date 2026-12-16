
import path from 'path';
import prisma from '../config/index.js';
import apierror from '../utils/apierror.js';
import apiresponse from '../utils/apiresponse.js';
import AsyncHandaler from '../utils/AsyncHandaler.js';
import fs, { stat, Stats } from 'fs'
import type { ProductStatus } from '../generated/prisma/enums.js';

const allowedStatuses = ["ACTIVE", "INACTIVE", "OUT_OF_STOCK", "DRAFT"];


/** Create a product with its category and any supplied images or variants. */
const createProduct = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }


    const { brand, description, name, stock, sku, comparePrice, price, attributes, categoryId } = req.body

    if (
        [brand, description, name, stock, sku, comparePrice, price, attributes, categoryId].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(409, "Data must be complete")
    }

    const check_categry = await prisma.category.findFirst(
        {
            where: {
                id: Number(categoryId)
            }
        }
    )

    if (!check_categry) {
        throw new apierror(404, "Given category is not exist")
    }

    const product = await prisma.product.create(
        {
            data: {
                categoryId: Number(categoryId),
                brand: brand as string,
                description: description as string,
                name: name as string
            }
        }
    )

    if (!product) {
        throw new apierror(422, "Product is not created")
    }

    const productVariant = await prisma.productVariant.create(
        {
            data: {
                productId: product.id,
                stock: Number(stock),
                name: name as string,
                sku: sku as string,
                price: Number(price),
                comparePrice: Number(price)
            }
        }
    )

    if (!productVariant) {
        throw new apierror(422, "product variant is not created")
    }

    const productImage = await prisma.productImage.create(
        {
            data: {
                productId: Number(product.id),
                alt: name as string,
                url: `http://localhost:${process.env.PORT}/public/images/${req.file?.filename}`
            }
        }
    )

    if (!productImage) {
        throw new apierror(422, "Product image is not created")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Product added successfully", [product, productImage, productVariant])
        )

});

/** Return products with pagination, search, sorting, category/status filters, and selected related data. */
const getAllProducts = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    const AllProducts = await prisma.product.findMany(
        {

            include: {
                images: true,
                variants: true,
                category: true,
                reviews: true
            }
        }
    )

    if (!AllProducts.length) {
        throw new apierror(404, "No any product exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "All products fetched", AllProducts)
        )

});

/** Fetch one product by ID or slug with category, images, and variants. */
const getProductById = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    const { id } = req.params

    const Product = await prisma.product.findFirst(
        {
            include: {
                images: true,
                variants: true,
                reviews: true
            },
            where: {
                id: Number(id),
            }
        }
    )

    if (!Product) {
        throw new apierror(404, "No product exist")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "product fetched", Product)
        )


});

/** Update product details and validate any changed category or related data. */
const updateProduct = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }


    const { id } = req.params

    const { brand, description, name, comparePrice, price } = req.body

    if (
        [brand, description, name, comparePrice, price].some(val => String(val).trim() === "" || val == undefined)
    ) {
        throw new apierror(409, "Data must be complete")
    }

    const check_product = await prisma.product.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check_product) {
        throw new apierror(404, "Product is not exist")
    }

    const product = await prisma.product.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                brand,
                description,
                name
            }
        }
    )

    if (!product) {
        throw new apierror(422, "Product is not updated")
    }

    const productVariant = await prisma.productVariant.updateMany(
        {
            where: {
                productId: product.id
            },
            data: {
                name,
                price,
                comparePrice
            }
        }
    )

    if (!productVariant) {
        throw new apierror(422, "product variant is not update")
    }

    const productImage = await prisma.productImage.create(
        {
            data: {
                productId: product.id,
                alt: name,
                url: `http://localhost:${process.env.PORT}/public/images/${req.file?.filename}`
            }
        }
    )

    if (!productImage) {
        throw new apierror(422, "Product image is not created")
    }

    res
        .status(200)
        .json(
            new apiresponse(200, "Product update successfully", [product, productImage, productVariant])
        )


});

/** Delete or deactivate a product while preserving order-history integrity. */
const deleteProduct = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }

    const { id } = req.params

    const check_product = await prisma.product.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )

    if (!check_product) {
        throw new apierror(409, "Product is not exist")
    }

    const productImage = await prisma.productImage.findFirst(
        {
            where: {
                productId: Number(id)
            }
        }
    )

    const pathname = new URL(productImage?.url as string).pathname;
    const imagePath = pathname.split("/").pop();
    const imagefullpath = path.join(process.cwd(), 'src', 'public', 'images', `${imagePath}`)

    fs.exists(`${imagefullpath}`, (response) => {
        if (!response) {
            throw new apierror(404, "Image url missmatch")
        }

        fs.unlink(`${imagefullpath}`, (err) => {
            if (err) {
                throw new apierror(500, "File delete error")
            }
        })

    })

    const deleteProduct = await prisma.product.delete(
        {
            where: {
                id: Number(id)
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Product deleted successfully", deleteProduct)
        )


});

/** Fetch products belonging to a category, including pagination and filtering. */
const getProductsByCategory = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    const { categoryId } = req.params

    const products = await prisma.product.findMany(
        {
            where: {
                categoryId: Number(categoryId),
                images: {
                    some: {}
                },
                variants: {
                    some: {}
                }
            },
            include: {
                images: true,
                variants: true
            }
        }
    )

    if (!products.length) {
        throw new apierror(404, "No any product exist")
    }


    res
        .status(200)
        .json(
            new apiresponse(200, "products fethced", products)
        )

});

/** Change a product's publication/availability status. */
const updateProductStatus = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }


    const { id } = req.params

    const { status } = req.body

    if (!allowedStatuses.includes(status.status)) {
        throw new apierror(400, "Invalid product status");
    }

    const check_product = await prisma.product.findFirst(
        {
            where: {
                id: Number(id)
            }
        }
    )


    if (!check_product) {
        throw new apierror(404, "Product is not exist")
    }

    const product = await prisma.product.update(
        {
            where: {
                id: Number(id)
            },
            data: {
                status: status?.status as ProductStatus
            }
        }
    )

    res
        .status(200)
        .json(
            new apiresponse(200, "Product status updated", product)
        )

});

/** Adjust variant inventory safely and record/validate the stock change. */
const updateProductStock = AsyncHandaler(async (req, res) => {
    // TODO: Implement this controller.

    if (req.user.role !== "ADMIN") {
        throw new apierror(401, "Unauthorised access")
    }


    const { variantId } = req.params
    const { stock } = req.body

    const productVariant = await prisma.productVariant.update(
        {
            where: {
                id: Number(variantId)
            },
            data: {
                stock: Number(stock)
            }
        }
    )

    res
        .status(200)
        .json(new apiresponse(200, "Stock updated", productVariant))
});

export {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
    updateProductStatus,
    updateProductStock,
};
