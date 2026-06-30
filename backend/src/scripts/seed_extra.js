require('dotenv').config();
const { sequelize, User, Role, Restaurant, Category, Food } = require('../models');

async function seedExtra() {
  console.log('Seeding 15 additional restaurants...');
  const ownerRole = await Role.findOne({ where: { name: 'owner' } });
  const allCats = await Category.findAll();
  
  if (!ownerRole || allCats.length === 0) {
    console.error('Run npm run seed first to create basic roles and categories.');
    process.exit(1);
  }

  for (let i = 1; i <= 15; i++) {
    const owner = await User.create({
      name: `Owner Resto ${i}`,
      email: `owner${i}@carimakan.id`,
      password: 'password123', // Will be hashed by Sequelize hooks
      role_id: ownerRole.id,
      is_verified: true,
      is_active: true,
    });
    
    const resto = await Restaurant.create({
      owner_id: owner.id,
      name: `Resto Nusantara ${i}`,
      slug: `resto-nusantara-${Date.now()}-${i}`,
      description: `Menyajikan hidangan terbaik nomor ${i} dengan cita rasa nusantara.`,
      full_address: `Jl. Sudirman No. ${100 + i}, Jakarta Pusat`,
      city: 'Jakarta',
      is_open: true,
      is_verified: true,
      rating_average: (Math.random() * (5 - 3.5) + 3.5).toFixed(1),
    });
    
    // Add 4-6 random foods
    const numFoods = Math.floor(Math.random() * 3) + 4;
    const foodNames = ['Nasi Goreng Spesial', 'Mie Kuah Pedas', 'Ayam Bakar Madu', 'Soto Ayam Betawi', 'Es Teh Lemon', 'Kopi Susu Aren'];
    
    for (let j = 0; j < numFoods; j++) {
      const cat = allCats[Math.floor(Math.random() * allCats.length)];
      const fName = foodNames[j % foodNames.length];
      await Food.create({
        restaurant_id: resto.id,
        category_id: cat.id,
        name: `${fName} ${i}`,
        slug: `food-${Date.now()}-${i}-${j}`,
        price: Math.floor(Math.random() * 300) * 100 + 15000,
        stock: 50,
        is_available: true,
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        rating_average: (Math.random() * (5 - 4) + 4).toFixed(1),
      });
    }
    console.log(`✅ Seeded Resto Nusantara ${i} with ${numFoods} menus.`);
  }
  
  console.log('Done!');
}

seedExtra().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1) });
