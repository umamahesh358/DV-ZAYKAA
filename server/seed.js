import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import ChefProfile from './src/models/ChefProfile.js';
import MenuItem from './src/models/MenuItem.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/zaykaa";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB, clearing old data...");
    
    await Promise.all([
      User.deleteMany({}),
      ChefProfile.deleteMany({}),
      MenuItem.deleteMany({})
    ]);

    const passwordParams = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash("password123", passwordParams);

    console.log("Seeding Admin...");
    await User.create({ name: "Admin Manager", email: "admin@zaykaa.in", password: hash, phone: "9999999999", role: "admin", isVerified: true });
    
    console.log("Seeding Customer...");
    const customer = await User.create({ name: "Rahul Deshmukh", email: "customer@zaykaa.in", password: hash, phone: "9876543210", role: "customer", address: "Koregoan Park, Pune", region: "Maharashtra", isVerified: true });

    console.log("Seeding Chefs and Menu...");
    const chefRani = await User.create({ name: "Rani Iyer", email: "chef1@zaykaa.in", password: hash, phone: "9111111111", role: "chef", region: "Tamil Nadu", isVerified: true });
    const profileRani = await ChefProfile.create({ userId: chefRani._id, kitchenName: "Rani's Chettinad Kitchen", address: "Indiranagar, Bangalore", region: "Tamil Nadu", specialties: ["Chettinad Chicken", "Sambar"], rating: 4.8, totalReviews: 24, isVerified: true });
    await User.findByIdAndUpdate(chefRani._id, { chefProfileId: profileRani._id });

    await MenuItem.create([
      { chefId: profileRani._id, name: "Chettinad Chicken Curry", description: "Spicy and authentic Chettinad style chicken", price: 180, category: "Lunch", isVeg: false, isSpecial: true, preparationTime: 45, ingredients: ["Chicken", "Chettinad Masala", "Coconut"], isAvailable: true, image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&q=80" },
      { chefId: profileRani._id, name: "Sambar Rice Combo", description: "Comforting sambar with rice and potato fry", price: 120, category: "Lunch", isVeg: true, isSpecial: false, preparationTime: 30, ingredients: ["Rice", "Toor Dal", "Vegetables"], isAvailable: true, image: "https://images.unsplash.com/photo-1614777986387-015c2a89b696?w=800&q=80" },
    ]);

    const chefAarti = await User.create({ name: "Aarti Patel", email: "chef2@zaykaa.in", password: hash, phone: "9222222222", role: "chef", region: "Gujarat", isVerified: true });
    const profileAarti = await ChefProfile.create({ userId: chefAarti._id, kitchenName: "Gujarati Rasoi", address: "Viman Nagar, Pune", region: "Gujarat", specialties: ["Dhokla", "Thepla", "Khandvi"], rating: 4.6, totalReviews: 18, isVerified: true });
    await User.findByIdAndUpdate(chefAarti._id, { chefProfileId: profileAarti._id });

    await MenuItem.create([
      { chefId: profileAarti._id, name: "Khaman Dhokla", description: "Soft, spongy, and mildly sweet snack", price: 80, category: "Snacks", isVeg: true, isSpecial: false, preparationTime: 20, ingredients: ["Besan", "Curry Leaves", "Mustard Seeds"], isAvailable: true, image: "https://images.unsplash.com/photo-1626082895617-2c6ad36ff329?w=800&q=80" },
      { chefId: profileAarti._id, name: "Gujarati Thali Special", description: "Complete thali with dal, shaak, roti, and sweet", price: 220, category: "Thali", isVeg: true, isSpecial: true, preparationTime: 60, ingredients: ["Wheat", "Dal", "Vegetables"], isAvailable: true, image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80" }
    ]);

    console.log("Seeding Delivery Partner...");
    await User.create({ name: "Suresh Kumar", email: "delivery@zaykaa.in", password: hash, phone: "9333333333", role: "delivery", isVerified: true });

    console.log("Database seeded successfully!");
    console.log("Default Password for all accounts: password123");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
