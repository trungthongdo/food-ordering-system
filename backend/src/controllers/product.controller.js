const ProductModel = require('../models/product.model');
const CategoryModel = require('../models/category.model');

const getCategories = async (req, res) => {
  try {
    const categories = await CategoryModel.getAll();
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const { category_id, search } = req.query;
    const products = await ProductModel.getAll({ category_id, search });
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy món ăn' });
    }
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

module.exports = { getCategories, getProducts, getProductById };