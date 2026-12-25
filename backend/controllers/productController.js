import path from 'path';
import fs from 'fs';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ApiError from '../utils/apiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const saveUploadedFiles = async (files, folder = 'verdant-roots/products') => {
  if (!files || files.length === 0) return [];
  const saved = [];

  for (const file of files) {
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, folder);
      saved.push(uploaded);
    } else {
      const uploadsDir = path.resolve('uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      const ext = path.extname(file.originalname) || '.jpg';
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      fs.writeFileSync(path.join(uploadsDir, filename), file.buffer);
      saved.push({ url: `/uploads/${filename}`, publicId: filename });
    }
  }
  return saved;
};

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    rating,
    inStock,
    featured,
    bestseller,
    newArrival,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { tags: regex }];
  }

  if (category && category !== 'all') {
    if (/^[0-9a-fA-F]{24}$/.test(category)) {
      filter.category = category;
    } else {
      const cat = await Category.findOne({ slug: category.toLowerCase() });
      if (cat) {
        filter.category = cat._id;
      } else {
        return res.status(200).json({
          success: true,
          products: [],
          pagination: { total: 0, page: 1, limit: Number(limit), pages: 0 },
        });
      }
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  if (rating) filter.rating = { $gte: Number(rating) };
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.isFeatured = true;
  if (bestseller === 'true') filter.isBestseller = true;
  if (newArrival === 'true') filter.isNewArrival = true;

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    popular: { soldCount: -1, numReviews: -1 },
    rating: { rating: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getProductSuggestions = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.status(200).json({ success: true, suggestions: [] });
  }
  const regex = new RegExp(q, 'i');
  const suggestions = await Product.find({
    isActive: true,
    $or: [{ name: regex }, { tags: regex }],
  })
    .select('name slug price discountPrice images category')
    .populate('category', 'name')
    .limit(6);

  res.status(200).json({ success: true, suggestions });
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { slug: id };
  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category?._id,
    isActive: true,
  })
    .select('name slug price discountPrice images rating numReviews stock isBestseller')
    .limit(4);

  res.status(200).json({ success: true, product, related });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    category,
    price,
    discountPrice,
    stock,
    sku,
    tags,
    isFeatured,
    isBestseller,
    isNewArrival,
    specifications,
    imageUrls,
  } = req.body;

  const baseSlug = slugify(name);
  let slug = baseSlug;
  let counter = 1;
  while (await Product.findOne({ slug })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const uploadedImages = await saveUploadedFiles(req.files, 'verdant-roots/products');
  let extraImages = [];
  if (imageUrls) {
    const parsedUrls = typeof imageUrls === 'string' ? JSON.parse(imageUrls) : imageUrls;
    if (Array.isArray(parsedUrls)) {
      extraImages = parsedUrls
        .filter((u) => typeof u === 'string' && u.trim())
        .map((url) => ({ url: url.trim(), publicId: '' }));
    }
  }

  const specs =
    typeof specifications === 'string' ? JSON.parse(specifications) : specifications || {};
  const tagList =
    typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : Array.isArray(tags)
      ? tags
      : [];

  const product = await Product.create({
    name,
    slug,
    description,
    category,
    price: Number(price),
    discountPrice: Number(discountPrice || 0),
    stock: Number(stock || 0),
    sku: sku || '',
    images: [...uploadedImages, ...extraImages],
    specifications: specs,
    tags: tagList,
    isFeatured: isFeatured === 'true' || isFeatured === true,
    isBestseller: isBestseller === 'true' || isBestseller === true,
    isNewArrival: isNewArrival === 'true' || isNewArrival === true,
  });

  const populated = await product.populate('category', 'name slug');
  res.status(201).json({ success: true, message: 'Product created', product: populated });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const fields = [
    'name',
    'description',
    'category',
    'price',
    'discountPrice',
    'stock',
    'sku',
    'isFeatured',
    'isBestseller',
    'isNewArrival',
    'isActive',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (['price', 'discountPrice', 'stock'].includes(field)) {
        product[field] = Number(req.body[field]);
      } else if (['isFeatured', 'isBestseller', 'isNewArrival', 'isActive'].includes(field)) {
        product[field] = req.body[field] === 'true' || req.body[field] === true;
      } else {
        product[field] = req.body[field];
      }
    }
  });

  if (req.body.name) {
    const newSlug = slugify(req.body.name);
    const conflict = await Product.findOne({ slug: newSlug, _id: { $ne: product._id } });
    if (!conflict) product.slug = newSlug;
  }

  if (req.body.specifications) {
    product.specifications = {
      ...product.specifications.toObject(),
      ...(typeof req.body.specifications === 'string'
        ? JSON.parse(req.body.specifications)
        : req.body.specifications),
    };
  }

  if (req.body.tags !== undefined) {
    product.tags =
      typeof req.body.tags === 'string'
        ? req.body.tags
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        : req.body.tags;
  }

  const uploadedImages = await saveUploadedFiles(req.files, 'verdant-roots/products');
  if (req.body.existingImages) {
    const keep =
      typeof req.body.existingImages === 'string'
        ? JSON.parse(req.body.existingImages)
        : req.body.existingImages;
    product.images = [...keep, ...uploadedImages];
  } else if (uploadedImages.length > 0) {
    product.images = [...product.images, ...uploadedImages];
  }

  if (req.body.imageUrls) {
    const urls =
      typeof req.body.imageUrls === 'string'
        ? JSON.parse(req.body.imageUrls)
        : req.body.imageUrls;
    if (Array.isArray(urls)) {
      const additions = urls
        .filter((u) => typeof u === 'string' && u.trim())
        .map((url) => ({ url: url.trim(), publicId: '' }));
      product.images = [...product.images, ...additions];
    }
  }

  await product.save();
  const populated = await product.populate('category', 'name slug');
  res.status(200).json({ success: true, message: 'Product updated', product: populated });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  for (const img of product.images || []) {
    if (img.publicId && isCloudinaryConfigured()) {
      await deleteFromCloudinary(img.publicId);
    }
  }

  await product.deleteOne();
  res.status(200).json({ success: true, message: 'Product deleted successfully' });
});
