import products from "../data/products.js";


export const getAllProducts = (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const search = req.query.search?.trim().toLowerCase();
    const category = req.query.category?.trim().toLowerCase();

    const minPrice =
      req.query.minPrice !== undefined
        ? Number(req.query.minPrice)
        : undefined;

    const maxPrice =
      req.query.maxPrice !== undefined
        ? Number(req.query.maxPrice)
        : undefined;

    if (page < 1 || limit < 1) {
      return res.status(400).json({
        message: "Page and limit must be positive numbers.",
      });
    }

    if (limit > 100) {
      return res.status(400).json({
        message: "Limit cannot be greater than 100.",
      });
    }

    if (
      (minPrice !== undefined && Number.isNaN(minPrice)) ||
      (maxPrice !== undefined && Number.isNaN(maxPrice))
    ) {
      return res.status(400).json({
        message: "minPrice and maxPrice must be valid numbers.",
      });
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      return res.status(400).json({
        message: "minPrice cannot be greater than maxPrice.",
      });
    }

    let results = [...products];

    if (search) {
      results = results.filter((product) => {
        return (
          product.name.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search)
        );
      });
    }

    if (category) {
      results = results.filter(
        (product) => product.category.toLowerCase() === category
      );
    }

    if (minPrice !== undefined) {
      results = results.filter(
        (product) => product.price >= minPrice
      );
    }

    if (maxPrice !== undefined) {
      results = results.filter(
        (product) => product.price <= maxPrice
      );
    }

    const total = results.length;

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedProducts = results.slice(
      startIndex,
      endIndex
    );

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      data: paginatedProducts,

      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const getProductById = (req, res) => {
  try {
    const { id } = req.params;

    const product = products.find(
      (product) => product.id === id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      data: product,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

export const createProduct = (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      stock,
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      !category ||
      stock === undefined
    ) {
      return res.status(400).json({
        message:
          "name, description, price, category, and stock are required.",
      });
    }

    if (
      typeof price !== "number" ||
      price < 0 ||
      typeof stock !== "number" ||
      stock < 0
    ) {
      return res.status(400).json({
        message:
          "Price and stock must be non-negative numbers.",
      });
    }

    const newProduct = {

      id: String(Date.now()),

      name: name.trim(),
      description: description.trim(),
      price,
      category: category.trim().toLowerCase(),
      stock,

      createdAt: new Date().toISOString(),
    };

    products.push(newProduct);

    return res.status(201).json({
      message: "Product created successfully.",
      data: newProduct,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};


export const updateProduct = (req, res) => {
  try {
    const { id } = req.params;

    const productIndex = products.findIndex(
      (product) => product.id === id
    );

    if (productIndex === -1) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    const {
      name,
      description,
      price,
      category,
      stock,
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      !category ||
      stock === undefined
    ) {
      return res.status(400).json({
        message:
          "name, description, price, category, and stock are required.",
      });
    }

    if (
      typeof price !== "number" ||
      price < 0 ||
      typeof stock !== "number" ||
      stock < 0
    ) {
      return res.status(400).json({
        message:
          "Price and stock must be non-negative numbers.",
      });
    }

    const existingProduct = products[productIndex];

    const updatedProduct = {
      id: existingProduct.id,
      name: name.trim(),
      description: description.trim(),
      price,
      category: category.trim().toLowerCase(),
      stock,

      createdAt: existingProduct.createdAt,

      updatedAt: new Date().toISOString(),
    };

    products[productIndex] = updatedProduct;

    return res.status(200).json({
      message: "Product updated successfully.",
      data: updatedProduct,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};


export const patchProduct = (req, res) => {
  try {
    const { id } = req.params;

    const product = products.find(
      (product) => product.id === id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "price",
      "category",
      "stock",
    ];

    const updates = req.body;

    // Find unsupported fields.
    const invalidFields = Object.keys(updates).filter(
      (key) => !allowedFields.includes(key)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: `Invalid fields: ${invalidFields.join(", ")}`,
      });
    }

    if (
      updates.price !== undefined &&
      (typeof updates.price !== "number" ||
        updates.price < 0)
    ) {
      return res.status(400).json({
        message: "Price must be a non-negative number.",
      });
    }

    if (
      updates.stock !== undefined &&
      (typeof updates.stock !== "number" ||
        updates.stock < 0)
    ) {
      return res.status(400).json({
        message: "Stock must be a non-negative number.",
      });
    }

    Object.assign(product, updates, {
      updatedAt: new Date().toISOString(),
    });

    return res.status(200).json({
      message: "Product updated successfully.",
      data: product,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};


export const deleteProduct = (req, res) => {
  try {
    const { id } = req.params;

    const productIndex = products.findIndex(
      (product) => product.id === id
    );

    if (productIndex === -1) {
      return res.status(404).json({
        message: "Product not found.",
      });
    }

    const deletedProduct = products.splice(
      productIndex,
      1
    )[0];

    return res.status(200).json({
      message: "Product deleted successfully.",
      data: deletedProduct,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};