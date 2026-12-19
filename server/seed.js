import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const g = (name, brand, category, price, stock, extra = {}) => ({
  name, brand, category, price, stock, type: 'guitar',
  material: 'Solid tonewoods with hand-finished lacquer',
  quality: 'Inspected and set up by our luthier before shipping',
  description: `${name} by ${brand} delivers a warm, balanced voice and a comfortable playing feel, built for players who care about craftsmanship.`,
  specs: { 'Body material': 'Mahogany', 'Neck material': 'Maple', 'Fingerboard': 'Rosewood', 'Strings': '6', 'Frets': '20', 'Dimensions': '1000 x 380 x 100 mm', 'Finish': 'Natural gloss', 'Weight': '2.4 kg' },
  ...extra,
});
const a = (name, brand, category, price, stock, extra = {}) => ({
  name, brand, category, price, stock, type: 'accessory',
  material: 'Durable, player-tested materials',
  quality: 'Checked for consistency before packing',
  description: `${name} from ${brand}: a dependable ${category.toLowerCase()} choice for everyday playing and stage use.`,
  specs: { Brand: brand, Compatibility: 'Most guitars' },
  ...extra,
});

const products = [
  g('Dreadnought D-28 Natural', 'Martin', 'Acoustic Guitar', 185000, 6, { featured: true, sold: 24, rating: 4.8, numReviews: 12 }),
  g('J-45 Standard Sunburst', 'Gibson', 'Acoustic Guitar', 245000, 3, { featured: true, sold: 15, offerPercent: 10 }),
  g('FA-135 Concert', 'Fender', 'Acoustic Guitar', 32000, 14, { sold: 40, recommended: true }),
  g('Stratocaster Player II', 'Fender', 'Electric Guitar', 120000, 8, { featured: true, sold: 33, specs: { 'Body material': 'Alder', 'Neck material': 'Maple', 'Fingerboard': 'Maple', 'Strings': '6', 'Frets': '22', 'Pickups': 'HSS', 'Finish': 'Sunburst', 'Weight': '3.4 kg' } }),
  g('Les Paul Standard 60s', 'Gibson', 'Electric Guitar', 310000, 2, { featured: true, sold: 9, specs: { 'Body material': 'Mahogany, maple cap', 'Neck material': 'Mahogany', 'Fingerboard': 'Rosewood', 'Strings': '6', 'Frets': '22', 'Pickups': 'HH', 'Finish': 'Iced tea', 'Weight': '4.1 kg' } }),
  g('SE Custom 24', 'PRS', 'Electric Guitar', 98000, 5, { offerPercent: 15, sold: 11 }),
  g('C40 Classical', 'Yamaha', 'Classical Guitar', 18500, 20, { sold: 60, recommended: true, specs: { 'Body material': 'Spruce top, meranti back', 'Neck material': 'Nato', 'Fingerboard': 'Rosewood', 'Strings': '6 (nylon)', 'Frets': '18', 'Finish': 'Natural', 'Weight': '1.8 kg' } }),
  g('Cordoba C5 Cedar', 'Cordoba', 'Classical Guitar', 42000, 7, { sold: 18 }),
  g('Precision Bass Player', 'Fender', 'Bass Guitar', 95000, 4, { sold: 14, specs: { 'Body material': 'Alder', 'Neck material': 'Maple', 'Fingerboard': 'Pau ferro', 'Strings': '4', 'Frets': '20', 'Pickups': 'Split-coil P', 'Finish': 'Black', 'Weight': '4.0 kg' } }),
  g('CPX600 Electro-Acoustic', 'Yamaha', 'Electro-Acoustic Guitar', 56000, 9, { sold: 27, featured: true, recommended: true, specs: { 'Body material': 'Spruce top, meranti back', 'Neck material': 'Nato', 'Fingerboard': 'Rosewood', 'Strings': '6', 'Frets': '20', 'Pickups': 'SRT piezo', 'Finish': 'Black', 'Weight': '2.3 kg' } }),
  g('Concert Ukulele Soprano', 'Kala', 'Other Guitar Types', 12500, 15, { sold: 22, specs: { 'Body material': 'Mahogany', 'Neck material': 'Mahogany', 'Fingerboard': 'Walnut', 'Strings': '4', 'Frets': '18', 'Finish': 'Satin', 'Weight': '0.6 kg' } }),
  a('Phosphor Bronze Light 12-53', "D'Addario", 'Guitar Strings', 1450, 120, { sold: 210, recommended: true }),
  a('Nickel Wound Regular 10-46', 'Ernie Ball', 'Guitar Strings', 1100, 90, { sold: 180 }),
  a('351 Shape Picks (12 pack)', 'Dunlop', 'Guitar Picks', 650, 200, { sold: 260 }),
  a('Leather Strap Walnut', 'Levy’s', 'Guitar Straps', 3200, 25, { sold: 40, offerPercent: 10 }),
  a('Clip-on Tuner CT-300', 'Snark', 'Guitar Tuners', 1800, 60, { sold: 120, recommended: true }),
  a('Deluxe Hardshell Case', 'Gator', 'Guitar Cases', 9500, 10, { sold: 30 }),
  a('Mustang LT25 Amp', 'Fender', 'Amplifiers', 28000, 6, { sold: 21, featured: true }),
  a('Quick-Change Capo', 'Kyser', 'Capos', 1600, 70, { sold: 95 }),
  a('Guitar Care Kit', 'Dunlop', 'Other Accessories', 2400, 35, { sold: 50 }),
];

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([Product.deleteMany(), Order.deleteMany(), User.deleteMany()]);
await Product.insertMany(products);
await User.create({ name: 'Store Admin', email: 'admin@guitarhaven.com', password: 'Admin@123', role: 'admin' });
await User.create({ name: 'Demo Customer', email: 'customer@guitarhaven.com', password: 'Customer@123' });
console.log(`Seeded ${products.length} products. Admin: admin@guitarhaven.com / Admin@123`);
await mongoose.disconnect();
