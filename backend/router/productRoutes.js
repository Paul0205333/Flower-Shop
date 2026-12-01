const router = require("express").Router();
const multer = require("multer");
const controller = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
      return callback(new Error("Only JPG, PNG, WEBP, or GIF images are allowed."));
    }
    callback(null, true);
  }
});

router.get("/", controller.getProducts);
router.get("/admin/archived", protect, adminOnly, controller.getArchivedProducts);
router.get("/:id", controller.getProductById);
router.post("/", protect, adminOnly, upload.single("image"), controller.createProduct);
router.patch("/:id/restore", protect, adminOnly, controller.restoreProduct);
router.patch("/:id", protect, adminOnly, upload.single("image"), controller.updateProduct);
router.delete("/:id/permanent", protect, adminOnly, controller.permanentlyDeleteProduct);
router.delete("/:id", protect, adminOnly, controller.deleteProduct);

module.exports = router;
