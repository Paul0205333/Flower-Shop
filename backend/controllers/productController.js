const Product = require("../models/product");
const Cart = require("../models/cart");
const Review = require("../models/review");
const Order = require("../models/order");

const uploadedImage = (file) => file
  ? `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
  : null;

exports.getProducts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);
    const filter = { isAvailable: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.flowerType) filter.flowerType = req.query.flowerType;
    if (req.query.occasion) filter.occasion = req.query.occasion;
    if (req.query.color) filter.colors = req.query.color;
    if (req.query.search) filter.$text = { $search: req.query.search };

    const [products, total] = await Promise.all([
      Product.find(filter).populate("category", "name").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Product.countDocuments(filter)
    ]);
    res.json({ products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: "Unable to retrieve products.", error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isAvailable: true }).populate("category", "name description");
    if (!product) return res.status(404).json({ message: "Flower product not found." });
    res.json({ product });
  } catch (error) {
    res.status(400).json({ message: "Invalid product ID.", error: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) payload.images = [uploadedImage(req.file)];
    else if (typeof payload.images === "string") payload.images = [payload.images];
    for (const key of ["occasion", "colors"]) {
      if (typeof payload[key] === "string") {
        try { payload[key] = JSON.parse(payload[key]); } catch { payload[key] = payload[key].split(",").map((v) => v.trim()).filter(Boolean); }
      }
    }
    const product = await Product.create(payload);
    res.status(201).json({ message: "Product created.", product });
  } catch (error) {
    res.status(400).json({ message: "Unable to create product.", error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.images = [uploadedImage(req.file)];
    for (const key of ["occasion", "colors"]) {
      if (typeof updates[key] === "string") {
        try { updates[key] = JSON.parse(updates[key]); } catch { updates[key] = updates[key].split(",").map((v) => v.trim()).filter(Boolean); }
      }
    }
    if (typeof updates.images === "string") {
      try { updates.images = JSON.parse(updates.images); } catch { updates.images = [updates.images]; }
    }
    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product updated.", product });
  } catch (error) {
    res.status(400).json({ message: "Unable to update product.", error: error.message });
  }
};


exports.getArchivedProducts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 100);
    const [products, total] = await Promise.all([
      Product.find({ isAvailable: false })
        .populate("category", "name")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments({ isAvailable: false })
    ]);
    res.json({ products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: "Unable to retrieve archived products.", error: error.message });
  }
};

exports.restoreProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isAvailable: true },
      { new: true, runValidators: true }
    ).populate("category", "name");
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product restored and visible in the storefront.", product });
  } catch (error) {
    res.status(400).json({ message: "Unable to restore product.", error: error.message });
  }
};

exports.permanentlyDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });

    // Remove live references while preserving historical order item details.
    await Promise.all([
      Cart.updateMany(
        { "items.product": product._id },
        { $pull: { items: { product: product._id } } }
      ),
      Review.deleteMany({ product: product._id }),
      Order.updateMany(
        { "items.product": product._id },
        { $set: { "items.$[item].product": null } },
        { arrayFilters: [{ "item.product": product._id }] }
      )
    ]);

    await Product.findByIdAndDelete(product._id);
    res.json({ message: "Product permanently deleted. Related cart items and reviews were removed; past order details were preserved." });
  } catch (error) {
    res.status(400).json({ message: "Unable to permanently delete product.", error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isAvailable: false }, { new: true });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product archived and hidden from the storefront." });
  } catch (error) {
    res.status(400).json({ message: "Unable to archive product.", error: error.message });
  }
};
