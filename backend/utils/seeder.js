import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Address from '../models/Address.js';

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const IMG = {
  monstera: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80',
  snake: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=900&q=80',
  pothos: 'https://images.unsplash.com/photo-1596724878582-76f1a8fdc24f?auto=format&fit=crop&w=900&q=80',
  fiddle: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=900&q=80',
  peaceLily: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?auto=format&fit=crop&w=900&q=80',
  indoorGen: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=900&q=80',
  succulent: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=900&q=80',
  palm: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=900&q=80',
  outdoor: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
  bamboo: 'https://images.unsplash.com/photo-1520412099551-62b6bafeb5bb?auto=format&fit=crop&w=900&q=80',
  rose: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
  flower: 'https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=900&q=80',
  orchid: 'https://images.unsplash.com/photo-1566928401440-1b2183a00b3b?auto=format&fit=crop&w=900&q=80',
  marigold: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=900&q=80',
  fruit: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=80',
  citrus: 'https://images.unsplash.com/photo-1557800636-894a64c1696f?auto=format&fit=crop&w=900&q=80',
  veg: 'https://images.unsplash.com/photo-1592419044706-39796d40f98c?auto=format&fit=crop&w=900&q=80',
  tomato: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80',
  tools: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
  pot: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=80',
  ceramicPot: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=900&q=80',
  seeds: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
  fertilizer: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=900&q=80',
};

const categoryData = [
  { name: 'Indoor Plants', description: 'Air-purifying foliage for bright living rooms, desks, and corners.', image: { url: IMG.monstera } },
  { name: 'Outdoor Plants', description: 'Hardy shrubs, climbers, and evergreens for balconies and gardens.', image: { url: IMG.outdoor } },
  { name: 'Flowering Plants', description: 'Fragrant blooms that add seasonal color to your home.', image: { url: IMG.rose } },
  { name: 'Fruit Plants', description: 'Grafted dwarf fruit trees suited for Indian terraces and pots.', image: { url: IMG.citrus } },
  { name: 'Vegetable Plants', description: 'Healthy kitchen-garden saplings for fresh homegrown produce.', image: { url: IMG.veg } },
  { name: 'Seeds', description: 'High-germination heirloom flower, herb, and vegetable seeds.', image: { url: IMG.seeds } },
  { name: 'Pots and Planters', description: 'Breathable terracotta, ceramic, and self-watering planters.', image: { url: IMG.pot } },
  { name: 'Gardening Tools', description: 'Durable pruning shears, trowels, watering cans, and kits.', image: { url: IMG.tools } },
  { name: 'Fertilizers', description: 'Organic vermicompost, neem cake, and liquid plant nutrition.', image: { url: IMG.fertilizer } },
  { name: 'Plant Accessories', description: 'Coco poles, plant stands, misters, and moisture meters.', image: { url: IMG.indoorGen } },
];

const mkProduct = (name, catSlug, price, discountPrice, stock, img, specs, flags = {}) => ({
  name,
  slug: slugify(name),
  catSlug,
  price,
  discountPrice,
  stock,
  description: `${name} is a nursery-grown, acclimatized specimen carefully selected by Verdant Roots horticulturists for Indian home environments. Delivered healthy in a secure ventilated box with care instructions.`,
  images: [{ url: img, publicId: '' }],
  specifications: specs,
  tags: [catSlug, ...(flags.tags || [])],
  rating: flags.rating || 4.5,
  numReviews: flags.numReviews || 12,
  soldCount: flags.soldCount || 45,
  isFeatured: Boolean(flags.featured),
  isBestseller: Boolean(flags.bestseller),
  isNewArrival: Boolean(flags.newArrival),
});

const rawProducts = [
  // 10 Indoor Plants
  mkProduct('Monstera Deliciosa', 'indoor-plants', 899, 699, 24, IMG.monstera, { watering: 'Once every 5-7 days', sunlight: 'Bright indirect light', soil: 'Chunky peat & perlite mix', height: '1.5 - 2 ft', potSize: '8 inch nursery pot', difficulty: 'Easy' }, { featured: true, bestseller: true, rating: 4.9, soldCount: 240, tags: ['monstera', 'air-purifying'] }),
  mkProduct('Snake Plant Laurentii', 'indoor-plants', 499, 349, 45, IMG.snake, { watering: 'Once every 10-14 days', sunlight: 'Low to bright indirect', soil: 'Cactus/succulent mix', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Very Easy' }, { bestseller: true, rating: 4.8, soldCount: 310, tags: ['low-maintenance', 'air-purifying'] }),
  mkProduct('Golden Pothos (Money Plant)', 'indoor-plants', 299, 199, 60, IMG.pothos, { watering: 'Twice a week', sunlight: 'Low to medium indirect', soil: 'Well-draining cocopeat mix', height: '0.8 - 1.2 ft', potSize: '5 inch nursery pot', difficulty: 'Very Easy' }, { bestseller: true, rating: 4.9, soldCount: 520, tags: ['trailing', 'money-plant'] }),
  mkProduct('Fiddle Leaf Fig', 'indoor-plants', 1299, 999, 14, IMG.fiddle, { watering: 'Once a week', sunlight: 'Bright filtered sunlight', soil: 'Loamy well-draining mix', height: '2 - 2.5 ft', potSize: '8 inch nursery pot', difficulty: 'Moderate' }, { featured: true, rating: 4.6, soldCount: 130 }),
  mkProduct('Peace Lily Spathiphyllum', 'indoor-plants', 549, 399, 32, IMG.peaceLily, { watering: 'Keep slightly moist', sunlight: 'Low to medium indirect', soil: 'Rich humus-based mix', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.7, soldCount: 215, tags: ['flowering', 'air-purifying'] }),
  mkProduct('ZZ Plant (Zamioculcas)', 'indoor-plants', 699, 549, 28, IMG.indoorGen, { watering: 'Every 2 weeks', sunlight: 'Low to bright indirect', soil: 'Fast-draining sandy mix', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Very Easy' }, { newArrival: true, rating: 4.8, soldCount: 175 }),
  mkProduct('Areca Palm Classic', 'indoor-plants', 799, 599, 22, IMG.palm, { watering: '2-3 times a week', sunlight: 'Bright indirect light', soil: 'Well-draining peat mix', height: '2.5 - 3 ft', potSize: '8 inch nursery pot', difficulty: 'Easy', petFriendly: true }, { featured: true, bestseller: true, rating: 4.7, soldCount: 198 }),
  mkProduct('Jade Plant (Crassula Ovata)', 'indoor-plants', 399, 279, 40, IMG.succulent, { watering: 'Once every 7-10 days', sunlight: 'Bright morning sun', soil: 'Succulent gritty mix', height: '0.6 - 1 ft', potSize: '5 inch nursery pot', difficulty: 'Easy', tags: ['succulent', 'lucky'] }, { newArrival: true, rating: 4.6, soldCount: 165 }),
  mkProduct('Syngonium Pink Arrowhead', 'indoor-plants', 449, 329, 26, IMG.indoorGen, { watering: 'Twice a week', sunlight: 'Bright indirect light', soil: 'Light airy potting mix', height: '0.8 - 1.2 ft', potSize: '5 inch nursery pot', difficulty: 'Easy' }, { newArrival: true, rating: 4.5, soldCount: 92 }),
  mkProduct('Rubber Plant Burgundy', 'indoor-plants', 749, 599, 18, IMG.fiddle, { watering: 'Once a week', sunlight: 'Bright indirect light', soil: 'Well-draining compost mix', height: '1.5 - 2 ft', potSize: '7 inch nursery pot', difficulty: 'Easy' }, { featured: true, rating: 4.8, soldCount: 145 }),

  // 10 Outdoor Plants
  mkProduct('Bougainvillea Magenta', 'outdoor-plants', 499, 379, 30, IMG.flower, { watering: 'Every 3-4 days', sunlight: 'Full direct sunlight', soil: 'Well-draining garden soil', height: '1.5 - 2.5 ft', potSize: '7 inch grow bag', difficulty: 'Easy' }, { bestseller: true, rating: 4.7, soldCount: 185 }),
  mkProduct('Lucky Bamboo Outdoor Clump', 'outdoor-plants', 599, 449, 20, IMG.bamboo, { watering: 'Moderate regular watering', sunlight: 'Partial sun to bright shade', soil: 'Moist fertile loam', height: '2 - 3 ft', potSize: '8 inch nursery pot', difficulty: 'Easy' }, { rating: 4.6, soldCount: 88 }),
  mkProduct('Thuja Morpankhi Pair', 'outdoor-plants', 699, 549, 25, IMG.outdoor, { watering: '2-3 times a week', sunlight: 'Full sun to partial shade', soil: 'Neutral garden soil', height: '1.5 - 2 ft', potSize: '7 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 162 }),
  mkProduct('Croton Petra Colorful', 'outdoor-plants', 449, 329, 34, IMG.outdoor, { watering: 'Twice a week', sunlight: 'Bright sun (4+ hrs)', soil: 'Moist rich potting soil', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Moderate' }, { rating: 4.4, soldCount: 95 }),
  mkProduct('Curry Leaf Plant (Kadi Patta)', 'outdoor-plants', 299, 199, 50, IMG.veg, { watering: '2-3 times a week', sunlight: 'Full direct sunlight', soil: 'Loamy organic soil', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.9, soldCount: 410 }),
  mkProduct('Holy Basil (Krishna Tulsi)', 'outdoor-plants', 199, 129, 75, IMG.outdoor, { watering: 'Daily light watering', sunlight: 'Direct morning sunlight', soil: 'Fertile garden loam', height: '0.8 - 1.2 ft', potSize: '5 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.9, soldCount: 620 }),
  mkProduct('Aloe Vera Medicinal', 'outdoor-plants', 249, 169, 48, IMG.succulent, { watering: 'Once a week', sunlight: 'Bright sunny spot', soil: 'Sandy fast-draining mix', height: '0.8 - 1 ft', potSize: '5 inch nursery pot', difficulty: 'Very Easy' }, { rating: 4.8, soldCount: 295 }),
  mkProduct('Lemongrass Fragrant Clump', 'outdoor-plants', 279, 199, 36, IMG.bamboo, { watering: '3 times a week', sunlight: 'Full direct sunlight', soil: 'Rich moist garden soil', height: '1.2 - 1.8 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { newArrival: true, rating: 4.6, soldCount: 112 }),
  mkProduct('Madhumalti (Rangoon Creeper)', 'outdoor-plants', 429, 329, 19, IMG.flower, { watering: 'Every 2-3 days', sunlight: 'Full sun', soil: 'Fertile well-draining soil', height: '2 - 2.5 ft', potSize: '7 inch grow bag', difficulty: 'Easy' }, { rating: 4.7, soldCount: 134 }),
  mkProduct('Cycas Sago Palm', 'outdoor-plants', 1199, 899, 10, IMG.palm, { watering: 'Once a week', sunlight: 'Partial to full sun', soil: 'Coarse well-draining mix', height: '1.5 - 2 ft', potSize: '9 inch nursery pot', difficulty: 'Easy' }, { featured: true, rating: 4.7, soldCount: 64 }),

  // 10 Flowering Plants
  mkProduct('Desi Red Rose Plant', 'flowering-plants', 349, 249, 40, IMG.rose, { watering: 'Every 2 days', sunlight: 'Full direct sun (5+ hrs)', soil: 'Rose mix with vermicompost', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Moderate' }, { bestseller: true, featured: true, rating: 4.8, soldCount: 340 }),
  mkProduct('Hibiscus Red Double Petal', 'flowering-plants', 329, 229, 35, IMG.flower, { watering: 'Every 1-2 days in summer', sunlight: 'Full direct sunlight', soil: 'Slightly acidic rich soil', height: '1.2 - 1.8 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.7, soldCount: 256 }),
  mkProduct('Mogra Jasmine (Bela)', 'flowering-plants', 299, 219, 42, IMG.flower, { watering: 'Every 2 days', sunlight: 'Full direct sunlight', soil: 'Loamy organic mix', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { rating: 4.9, soldCount: 380 }),
  mkProduct('Phalaenopsis Purple Orchid', 'flowering-plants', 1499, 1199, 12, IMG.orchid, { watering: 'Once a week mist/soak', sunlight: 'Bright filtered light', soil: 'Orchid bark & moss', height: '1.2 - 1.6 ft', potSize: '5 inch clear pot', difficulty: 'Moderate' }, { featured: true, newArrival: true, rating: 4.9, soldCount: 84 }),
  mkProduct('African Marigold Orange', 'flowering-plants', 199, 149, 55, IMG.marigold, { watering: 'Every 2 days', sunlight: 'Full sunlight', soil: 'Regular garden soil', height: '0.8 - 1 ft', potSize: '5 inch nursery pot', difficulty: 'Easy' }, { rating: 4.6, soldCount: 210 }),
  mkProduct('Ixora Dwarf Coral', 'flowering-plants', 379, 279, 28, IMG.flower, { watering: '3 times a week', sunlight: 'Full sun to light shade', soil: 'Acidic rich soil', height: '1 - 1.5 ft', potSize: '6 inch nursery pot', difficulty: 'Easy' }, { rating: 4.5, soldCount: 97 }),
  mkProduct('Adenium Desert Rose', 'flowering-plants', 699, 499, 16, IMG.rose, { watering: 'Once every 7 days', sunlight: 'Full blazing sun', soil: 'Gritty cactus soil', height: '0.8 - 1.2 ft', potSize: '6 inch bonsai pot', difficulty: 'Easy' }, { featured: true, rating: 4.8, soldCount: 158 }),
  mkProduct('Plumeria Frangipani (Champa)', 'flowering-plants', 599, 449, 20, IMG.flower, { watering: 'Every 4-5 days', sunlight: 'Full sunlight', soil: 'Well-draining sandy soil', height: '2 - 2.5 ft', potSize: '7 inch grow bag', difficulty: 'Easy' }, { rating: 4.7, soldCount: 112 }),
  mkProduct('Vinca Periwinkle Mix (Sadabahar)', 'flowering-plants', 179, 129, 65, IMG.marigold, { watering: 'Every 2-3 days', sunlight: 'Full sunlight', soil: 'Well-draining soil', height: '0.6 - 0.9 ft', potSize: '5 inch nursery pot', difficulty: 'Very Easy' }, { rating: 4.6, soldCount: 224 }),
  mkProduct('Chrysanthemum Yellow (Shevanti)', 'flowering-plants', 249, 179, 32, IMG.marigold, { watering: 'Every 2 days', sunlight: 'Morning full sun', soil: 'Fertile loose mix', height: '0.8 - 1.2 ft', potSize: '5 inch nursery pot', difficulty: 'Easy' }, { newArrival: true, rating: 4.7, soldCount: 138 }),

  // 5 Fruit Plants
  mkProduct('Kagzi Lemon Grafted Plant', 'fruit-plants', 499, 379, 22, IMG.citrus, { watering: 'Every 2-3 days', sunlight: 'Full sunlight (6+ hrs)', soil: 'Loamy compost-rich mix', height: '1.8 - 2.5 ft', potSize: '8 inch grow bag', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 204 }),
  mkProduct('Guava Allahabad Safeda Grafted', 'fruit-plants', 599, 449, 18, IMG.fruit, { watering: '2-3 times a week', sunlight: 'Full sunlight', soil: 'Fertile garden loam', height: '2 - 2.8 ft', potSize: '8 inch grow bag', difficulty: 'Easy' }, { rating: 4.7, soldCount: 132 }),
  mkProduct('Dwarf Mango Amrapali Grafted', 'fruit-plants', 999, 799, 12, IMG.fruit, { watering: 'Twice a week', sunlight: 'Full sunlight', soil: 'Deep well-draining loam', height: '2.5 - 3 ft', potSize: '10 inch grow bag', difficulty: 'Moderate' }, { featured: true, rating: 4.9, soldCount: 95 }),
  mkProduct('Pomegranate Bhagwa Dwarf', 'fruit-plants', 549, 419, 20, IMG.fruit, { watering: 'Every 3-4 days', sunlight: 'Full sunlight', soil: 'Sandy loam soil', height: '1.5 - 2.2 ft', potSize: '8 inch grow bag', difficulty: 'Easy' }, { rating: 4.6, soldCount: 88 }),
  mkProduct('Sweet Lime (Mosambi) Grafted', 'fruit-plants', 649, 499, 15, IMG.citrus, { watering: 'Every 2-3 days', sunlight: 'Full sunlight', soil: 'Rich loamy mix', height: '2 - 2.5 ft', potSize: '8 inch grow bag', difficulty: 'Moderate' }, { newArrival: true, rating: 4.5, soldCount: 54 }),

  // 5 Vegetable Plants
  mkProduct('Cherry Tomato Sapling (Pack of 2)', 'vegetable-plants', 199, 149, 40, IMG.tomato, { watering: 'Daily light watering', sunlight: 'Full sunlight (5-6 hrs)', soil: 'Organic veggie mix', height: '0.6 - 1 ft', potSize: '4 inch nursery pot', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 192 }),
  mkProduct('Hot Green Chilli Plant (Pack of 2)', 'vegetable-plants', 179, 129, 45, IMG.veg, { watering: 'Every 1-2 days', sunlight: 'Full sunlight', soil: 'Well-draining compost soil', height: '0.6 - 1 ft', potSize: '4 inch nursery pot', difficulty: 'Easy' }, { rating: 4.7, soldCount: 168 }),
  mkProduct('Brinjal Purple Long Sapling', 'vegetable-plants', 149, 99, 38, IMG.veg, { watering: 'Every 1-2 days', sunlight: 'Full sunlight', soil: 'Nutrient-rich soil', height: '0.6 - 0.9 ft', potSize: '4 inch nursery pot', difficulty: 'Easy' }, { rating: 4.5, soldCount: 102 }),
  mkProduct('Mint (Pudina) Fresh Pot', 'vegetable-plants', 199, 149, 50, IMG.veg, { watering: 'Keep evenly moist', sunlight: 'Partial sun to bright shade', soil: 'Moist humus mix', height: '0.5 - 0.8 ft', potSize: '5 inch nursery pot', difficulty: 'Very Easy' }, { bestseller: true, rating: 4.9, soldCount: 280 }),
  mkProduct('Coriander & Spinach Herb Duo', 'vegetable-plants', 189, 139, 35, IMG.veg, { watering: 'Keep soil lightly moist', sunlight: 'Morning sun', soil: 'Loose organic potting mix', height: '0.4 - 0.7 ft', potSize: '5 inch nursery pot', difficulty: 'Easy' }, { newArrival: true, rating: 4.6, soldCount: 118 }),

  // 5 Gardening Tools
  mkProduct('Carbon Steel Pruning Secateurs', 'gardening-tools', 499, 399, 42, IMG.tools, { watering: 'N/A', sunlight: 'Store dry', soil: 'N/A', height: '8 inch blade tool', potSize: 'Standard grip', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 215 }),
  mkProduct('3-Piece Hand Trowel & Cultivator Kit', 'gardening-tools', 599, 449, 36, IMG.tools, { watering: 'N/A', sunlight: 'Store dry', soil: 'N/A', height: '11 inch tools', potSize: 'Ergonomic wood handle', difficulty: 'Easy' }, { rating: 4.7, soldCount: 174 }),
  mkProduct('Long-Spout Metal Watering Can (2L)', 'gardening-tools', 799, 649, 25, IMG.indoorGen, { watering: '2 Liter capacity', sunlight: 'Powder-coated steel', soil: 'N/A', height: '10 inch', potSize: 'Precision spout', difficulty: 'Easy' }, { featured: true, rating: 4.9, soldCount: 132 }),
  mkProduct('Fine-Mist Brass Plant Mister (300ml)', 'gardening-tools', 449, 349, 30, IMG.pot, { watering: '300ml capacity', sunlight: 'Indoor use', soil: 'N/A', height: '6.5 inch', potSize: 'Brass nozzle', difficulty: 'Easy' }, { newArrival: true, rating: 4.7, soldCount: 98 }),
  mkProduct('Heavy-Duty Garden Gloves (Pair)', 'gardening-tools', 299, 219, 55, IMG.tools, { watering: 'Washable', sunlight: 'Thorn resistant', soil: 'N/A', height: 'Free size', potSize: 'Non-slip grip', difficulty: 'Easy' }, { rating: 4.6, soldCount: 210 }),

  // 5 Pots and Planters
  mkProduct('Handcrafted Terracotta Pot (8 Inch)', 'pots-and-planters', 399, 299, 45, IMG.pot, { watering: 'Natural breathable clay', sunlight: 'Indoor & outdoor', soil: 'Drainage hole included', height: '7.5 inch', potSize: '8 inch diameter', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 260 }),
  mkProduct('Matte Cream Ceramic Planter', 'pots-and-planters', 699, 549, 28, IMG.ceramicPot, { watering: 'Includes saucer', sunlight: 'Indoor aesthetic', soil: 'Drainage hole included', height: '6.5 inch', potSize: '6 inch diameter', difficulty: 'Easy' }, { featured: true, rating: 4.9, soldCount: 185 }),
  mkProduct('Self-Watering Table Planter (Set of 2)', 'pots-and-planters', 599, 449, 32, IMG.pot, { watering: '7-day reservoir', sunlight: 'Indoor/balcony', soil: 'Hydro-wick included', height: '5.5 inch', potSize: '5 inch diameter', difficulty: 'Easy' }, { newArrival: true, rating: 4.7, soldCount: 140 }),
  mkProduct('Hanging Macrame Cotton Planter', 'pots-and-planters', 499, 369, 24, IMG.indoorGen, { watering: 'Fits 5-7 inch pots', sunlight: 'Indoor & covered patio', soil: 'Pot not included', height: '36 inch length', potSize: 'Universal cradle', difficulty: 'Easy' }, { rating: 4.8, soldCount: 120 }),
  mkProduct('Minimalist Fluted Fiberglass Planter', 'pots-and-planters', 1199, 949, 14, IMG.ceramicPot, { watering: 'Weather-resistant', sunlight: 'UV-stabilized finish', soil: 'Optional drain plug', height: '12 inch', potSize: '10 inch diameter', difficulty: 'Easy' }, { newArrival: true, rating: 4.7, soldCount: 68 }),

  // Seeds, Fertilizers & Accessories (bonus catalog depth)
  mkProduct('Kitchen Garden Heirloom Seed Kit (10 Packs)', 'seeds', 399, 299, 60, IMG.seeds, { watering: 'Keep moist until sprouting', sunlight: 'Full sun', soil: 'Fine cocopeat mix', height: 'Varies', potSize: 'Seed trays/pots', difficulty: 'Easy' }, { bestseller: true, rating: 4.8, soldCount: 290 }),
  mkProduct('Wildflower Pollinator Seed Mix', 'seeds', 249, 179, 50, IMG.flower, { watering: 'Light daily misting', sunlight: 'Full sunlight', soil: 'Loose garden soil', height: '1 - 2 ft bloom', potSize: 'Outdoor beds', difficulty: 'Easy' }, { rating: 4.6, soldCount: 124 }),
  mkProduct('Organic Vermicompost (5 kg)', 'fertilizers', 349, 269, 80, IMG.fertilizer, { watering: 'Apply & water lightly', sunlight: 'All plants', soil: '100% organic', height: '5 kg bag', potSize: 'All sizes', difficulty: 'Easy' }, { bestseller: true, rating: 4.9, soldCount: 430 }),
  mkProduct('Cold-Pressed Neem Oil Spray (500ml)', 'fertilizers', 299, 229, 44, IMG.fertilizer, { watering: 'Spray weekly at dusk', sunlight: 'Avoid midday sun', soil: 'Natural pest control', height: '500ml bottle', potSize: 'Ready to use', difficulty: 'Easy' }, { rating: 4.7, soldCount: 198 }),
  mkProduct('Moss Coco Coir Pole (3 ft)', 'plant-accessories', 349, 249, 36, IMG.monstera, { watering: 'Mist pole to keep damp', sunlight: 'Indoor climbing plants', soil: 'Insert firmly in pot', height: '3 ft height', potSize: '6-10 inch pots', difficulty: 'Easy' }, { rating: 4.7, soldCount: 152 }),
  mkProduct('3-in-1 Soil Moisture & pH Meter', 'plant-accessories', 599, 449, 26, IMG.indoorGen, { watering: 'No batteries needed', sunlight: 'Reads light level too', soil: 'Probes 6 inches deep', height: '10 inch probe', potSize: 'All pots', difficulty: 'Easy' }, { newArrival: true, rating: 4.6, soldCount: 110 }),
];

const importData = async () => {
  await connectDB();

  await Promise.all([
    Category.deleteMany(),
    Product.deleteMany(),
    Coupon.deleteMany(),
    Review.deleteMany(),
    Order.deleteMany(),
    Cart.deleteMany(),
    Wishlist.deleteMany(),
    Address.deleteMany(),
  ]);

  const categories = await Category.insertMany(
    categoryData.map((c) => ({ ...c, slug: slugify(c.name) }))
  );
  const catMap = new Map(categories.map((c) => [c.slug, c._id]));

  const productsToInsert = rawProducts.map(({ catSlug, ...rest }) => ({
    ...rest,
    category: catMap.get(catSlug),
  }));
  const products = await Product.insertMany(productsToInsert);

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@verdantroots.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@verdantroots.in';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@1234';

  await User.deleteMany({ email: { $in: [adminEmail, customerEmail] } });
  const [adminUser, customerUser] = await User.create([
    {
      name: 'Verdant Admin',
      email: adminEmail,
      password: adminPassword,
      phone: '9876543210',
      role: 'admin',
    },
    {
      name: 'Aarav Sharma',
      email: customerEmail,
      password: customerPassword,
      phone: '9811122233',
      role: 'customer',
    },
  ]);

  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  await Coupon.insertMany([
    {
      code: 'GREEN15',
      description: '15% off on orders above ₹999 (max ₹300 off)',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 999,
      maxDiscountAmount: 300,
      expiryDate: nextYear,
      usageLimit: 500,
    },
    {
      code: 'FIRST100',
      description: 'Flat ₹100 off on your first order above ₹499',
      discountType: 'fixed',
      discountValue: 100,
      minOrderAmount: 499,
      expiryDate: nextYear,
      usageLimit: 1000,
    },
    {
      code: 'BLOOM20',
      description: '20% off on orders above ₹1,499',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmount: 1499,
      maxDiscountAmount: 500,
      expiryDate: nextYear,
      usageLimit: 300,
    },
  ]);

  // Seed sample reviews for top products
  const firstTwo = products.slice(0, 2);
  await Review.insertMany([
    {
      user: customerUser._id,
      product: firstTwo[0]._id,
      rating: 5,
      title: 'Arrived lush and healthy!',
      comment: 'Packing was eco-friendly and sturdy. Leaves already have gorgeous fenestrations.',
    },
    {
      user: adminUser._id,
      product: firstTwo[1]._id,
      rating: 5,
      title: 'Super low-maintenance beauty',
      comment: 'Looks crisp on my study desk and barely needs watering every two weeks.',
    },
  ]);

  console.log(`Seeded ${categories.length} categories, ${products.length} products, 3 coupons, and 2 dev accounts.`);
  console.log(`Admin dev login: ${adminEmail} / ${adminPassword}`);
  console.log(`Customer dev login: ${customerEmail} / ${customerPassword}`);
  await mongoose.connection.close();
  process.exit(0);
};

const destroyData = async () => {
  await connectDB();
  await Promise.all([
    Category.deleteMany(),
    Product.deleteMany(),
    Coupon.deleteMany(),
    Review.deleteMany(),
    Order.deleteMany(),
    Cart.deleteMany(),
    Wishlist.deleteMany(),
    Address.deleteMany(),
  ]);
  console.log('Cleared seeded nursery collections.');
  await mongoose.connection.close();
  process.exit(0);
};

if (process.argv.includes('--destroy')) {
  destroyData().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  importData().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
