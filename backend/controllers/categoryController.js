import path from 'path';
import fs from 'fs';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBufferToCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const data = categories.map((cat) => ({
    ...cat.toObject(),
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.status(200).json({ success: true, categories: data });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, imageUrl } = req.body;
  const slug = slugify(name);

  let image = { url: imageUrl || '', publicId: '' };
  if (req.file) {
    if (isCloudinaryConfigured()) {
      image = await uploadBufferToCloudinary(req.file.buffer, 'verdant-roots/categories');
    } else {
      const uploadsDir = path.resolve('uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      const filename = `cat-${Date.now()}${path.extname(req.file.originalname) || '.jpg'}`;
      fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
      image = { url: `/uploads/${filename}`, publicId: filename };
    }
  }

  const category = await Category.create({ name, slug, description: description || '', image });
  res.status(201).json({ success: true, message: 'Category created', category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  if (req.body.name) {
    category.name = req.body.name;
    category.slug = slugify(req.body.name);
  }
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.isActive !== undefined) {
    category.isActive = req.body.isActive === 'true' || req.body.isActive === true;
  }
  if (req.body.imageUrl) {
    category.image = { url: req.body.imageUrl, publicId: '' };
  }
  if (req.file) {
    if (isCloudinaryConfigured()) {
      category.image = await uploadBufferToCloudinary(req.file.buffer, 'verdant-roots/categories');
    } else {
      const uploadsDir = path.resolve('uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      const filename = `cat-${Date.now()}${path.extname(req.file.originalname) || '.jpg'}`;
      fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
      category.image = { url: `/uploads/${filename}`, publicId: filename };
    }
  }

  await category.save();
  res.status(200).json({ success: true, message: 'Category updated', category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete category with ${productCount} linked products. Reassign them first.`
    );
  }

  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted' });
});
