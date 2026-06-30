require('dotenv').config();
const bcrypt = require('bcryptjs');

async function seedSampleData() {
  const { sequelize, Role, User, Restaurant, Category, Food, Banner } = require('../models');

  console.log('Seeding sample data...');

  // Seed Categories
  const categories = [
    { name: 'Nasi & Lauk', slug: 'nasi-lauk', icon: '🍚', sort_order: 1 },
    { name: 'Mie & Bakso', slug: 'mie-bakso', icon: '🍜', sort_order: 2 },
    { name: 'Ayam & Bebek', slug: 'ayam-bebek', icon: '🍗', sort_order: 3 },
    { name: 'Seafood', slug: 'seafood', icon: '🦐', sort_order: 4 },
    { name: 'Pizza & Pasta', slug: 'pizza-pasta', icon: '🍕', sort_order: 5 },
    { name: 'Burger & Sandwich', slug: 'burger-sandwich', icon: '🍔', sort_order: 6 },
    { name: 'Minuman', slug: 'minuman', icon: '🥤', sort_order: 7 },
    { name: 'Dessert', slug: 'dessert', icon: '🍰', sort_order: 8 },
    { name: 'Sarapan', slug: 'sarapan', icon: '🥞', sort_order: 9 },
    { name: 'Snack', slug: 'snack', icon: '🍟', sort_order: 10 },
  ];

  for (const cat of categories) {
    await Category.findOrCreate({ where: { name: cat.name }, defaults: cat });
  }
  console.log('✅ Categories seeded');

  // Seed Admin User
  const adminRole = await Role.findOne({ where: { name: 'admin' } });
  const ownerRole = await Role.findOne({ where: { name: 'owner' } });
  const userRole = await Role.findOne({ where: { name: 'user' } });

  const [admin] = await User.findOrCreate({
    where: { email: 'admin@carimakan.id' },
    defaults: {
      name: 'Admin CariMakan',
      email: 'admin@carimakan.id',
      password: 'admin123',
      role_id: adminRole.id,
      is_verified: true,
      is_active: true,
    },
  });
  console.log('✅ Admin user seeded (admin@carimakan.id / admin123)');

  const [owner] = await User.findOrCreate({
    where: { email: 'owner@carimakan.id' },
    defaults: {
      name: 'Owner Demo',
      email: 'owner@carimakan.id',
      password: 'owner123',
      role_id: ownerRole.id,
      is_verified: true,
      is_active: true,
    },
  });
  console.log('✅ Owner user seeded (owner@carimakan.id / owner123)');

  const [testUser] = await User.findOrCreate({
    where: { email: 'user@carimakan.id' },
    defaults: {
      name: 'User Demo',
      email: 'user@carimakan.id',
      password: 'user1234',
      role_id: userRole.id,
      is_verified: true,
      is_active: true,
    },
  });
  console.log('✅ Test user seeded (user@carimakan.id / user1234)');

  // Seed Restaurant
  const [restaurant] = await Restaurant.findOrCreate({
    where: { owner_id: owner.id },
    defaults: {
      owner_id: owner.id,
      name: 'Warung Makan Barokah',
      slug: 'warung-makan-barokah',
      description: 'Warung makan dengan cita rasa rumahan yang lezat dan terjangkau',
      phone: '081234567890',
      full_address: 'Jl. Sudirman No. 10, Jakarta Pusat',
      city: 'Jakarta',
      province: 'DKI Jakarta',
      latitude: -6.2000,
      longitude: 106.8166,
      is_open: true,
      is_verified: true,
      rating_average: 4.5,
    },
  });
  console.log('✅ Restaurant seeded');

  // Seed Foods
  const categoryMap = {};
  const allCats = await Category.findAll();
  allCats.forEach(c => { categoryMap[c.name] = c.id; });

  const foods = [
    { name: 'Nasi Goreng Spesial', slug: 'nasi-goreng-spesial', price: 25000, stock: 50, description: 'Nasi goreng dengan telur, ayam, dan sayuran segar', category_id: categoryMap['Nasi & Lauk'], rating_average: 4.8, total_sold: 234, image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80' },
    { name: 'Mie Ayam Komplit', slug: 'mie-ayam-komplit', price: 18000, stock: 30, description: 'Mie ayam dengan bakso, pangsit, dan ceker', category_id: categoryMap['Mie & Bakso'], rating_average: 4.7, total_sold: 189, image: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80' },
    { name: 'Ayam Bakar Madu', slug: 'ayam-bakar-madu', price: 30000, stock: 20, description: 'Ayam bakar dengan bumbu madu pilihan', category_id: categoryMap['Ayam & Bebek'], rating_average: 4.9, total_sold: 312, image: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&w=800&q=80' },
    { name: 'Es Teh Manis', slug: 'es-teh-manis', price: 6000, stock: 100, description: 'Teh manis dingin yang menyegarkan', category_id: categoryMap['Minuman'], rating_average: 4.5, total_sold: 500, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80' },
    { name: 'Bakso Urat Jumbo', slug: 'bakso-urat-jumbo', price: 22000, stock: 40, description: 'Bakso urat dengan kuah kaldu sapi yang gurih', category_id: categoryMap['Mie & Bakso'], promo_price: 18000, rating_average: 4.6, total_sold: 156, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
    { name: 'Nasi Uduk Betawi', slug: 'nasi-uduk-betawi', price: 20000, stock: 25, description: 'Nasi uduk khas Betawi dengan lauk komplit', category_id: categoryMap['Nasi & Lauk'], rating_average: 4.7, total_sold: 98, image: 'https://images.unsplash.com/photo-1626804475297-41609ea2b5eb?auto=format&fit=crop&w=800&q=80' },
    { name: 'Tempe Mendoan', slug: 'tempe-mendoan', price: 10000, stock: 60, description: 'Tempe mendoan renyah dengan bumbu khas', category_id: categoryMap['Snack'], rating_average: 4.4, total_sold: 267, image: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?auto=format&fit=crop&w=800&q=80' },
    { name: 'Pisang Goreng Keju', slug: 'pisang-goreng-keju', price: 15000, stock: 35, description: 'Pisang goreng crispy dengan topping keju leleh', category_id: categoryMap['Dessert'], promo_price: 12000, rating_average: 4.8, total_sold: 143, image: 'https://images.unsplash.com/photo-1605807646983-377bc5a76493?auto=format&fit=crop&w=800&q=80' },
    { name: 'Sate Ayam Madura', slug: 'sate-ayam-madura', price: 28000, stock: 40, description: 'Sate ayam dengan bumbu kacang khas Madura', category_id: categoryMap['Ayam & Bebek'], promo_price: 24000, rating_average: 4.9, total_sold: 420, image: 'https://images.unsplash.com/photo-1627662236973-4fd8358fa206?auto=format&fit=crop&w=800&q=80' },
    { name: 'Soto Betawi Daging', slug: 'soto-betawi-daging', price: 35000, stock: 30, description: 'Soto Betawi kuah santan dengan daging sapi empuk', category_id: categoryMap['Nasi & Lauk'], rating_average: 4.8, total_sold: 210, image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80' },
    { name: 'Ikan Bakar Jimbaran', slug: 'ikan-bakar-jimbaran', price: 45000, stock: 15, description: 'Ikan bakar segar dengan bumbu pedas manis khas Jimbaran', category_id: categoryMap['Seafood'], promo_price: 39000, rating_average: 4.7, total_sold: 125, image: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&w=800&q=80' },
    { name: 'Pizza MeatLover', slug: 'pizza-meatlover', price: 65000, stock: 20, description: 'Pizza dengan topping sosis, pepperoni, dan keju mozzarella', category_id: categoryMap['Pizza & Pasta'], rating_average: 4.6, total_sold: 340, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80' },
    { name: 'Spaghetti Carbonara', slug: 'spaghetti-carbonara', price: 38000, stock: 25, description: 'Spaghetti creamy dengan smoked beef dan jamur', category_id: categoryMap['Pizza & Pasta'], promo_price: 32000, rating_average: 4.8, total_sold: 215, image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80' },
    { name: 'Beef Burger Premium', slug: 'beef-burger-premium', price: 42000, stock: 30, description: 'Burger dengan 100% daging sapi Australia dan keju', category_id: categoryMap['Burger & Sandwich'], rating_average: 4.7, total_sold: 280, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
    { name: 'Es Kopi Susu Aren', slug: 'es-kopi-susu-aren', price: 18000, stock: 80, description: 'Kopi susu dengan gula aren asli yang manis legit', category_id: categoryMap['Minuman'], promo_price: 15000, rating_average: 4.9, total_sold: 650, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80' },
    { name: 'Matcha Latte', slug: 'matcha-latte', price: 22000, stock: 50, description: 'Minuman matcha premium dengan susu segar', category_id: categoryMap['Minuman'], rating_average: 4.7, total_sold: 320, image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80' },
    { name: 'Pancake Blueberry', slug: 'pancake-blueberry', price: 28000, stock: 20, description: 'Pancake lembut dengan saus blueberry dan es krim', category_id: categoryMap['Sarapan'], rating_average: 4.8, total_sold: 145, image: 'https://images.unsplash.com/photo-1528207776546-3221864e24eb?auto=format&fit=crop&w=800&q=80' },
    { name: 'Croffle Maple Syrup', slug: 'croffle-maple-syrup', price: 20000, stock: 35, description: 'Croffle renyah dengan sirup maple manis', category_id: categoryMap['Snack'], promo_price: 16000, rating_average: 4.6, total_sold: 210, image: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?auto=format&fit=crop&w=800&q=80' },
    { name: 'Bebek Goreng Kremes', slug: 'bebek-goreng-kremes', price: 35000, stock: 25, description: 'Bebek goreng gurih dengan kremesan renyah', category_id: categoryMap['Ayam & Bebek'], rating_average: 4.8, total_sold: 198, image: 'https://images.unsplash.com/photo-1627662236973-4fd8358fa206?auto=format&fit=crop&w=800&q=80' },
    { name: 'Udang Saus Padang', slug: 'udang-saus-padang', price: 42000, stock: 20, description: 'Udang segar masak saus padang pedas gurih', category_id: categoryMap['Seafood'], promo_price: 36000, rating_average: 4.7, total_sold: 175, image: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&w=800&q=80' },
  ];

  for (const food of foods) {
    await Food.findOrCreate({
      where: { name: food.name, restaurant_id: restaurant.id },
      defaults: { ...food, restaurant_id: restaurant.id, is_available: true },
    });
  }
  console.log('✅ Foods seeded (20 items)');

  // Seed Banner
  await Banner.findOrCreate({
    where: { title: 'Promo Ramadan' },
    defaults: {
      title: 'Promo Ramadan',
      description: 'Dapatkan diskon 20% untuk semua menu selama bulan Ramadan',
      image_url: 'https://placehold.co/800x300/8B5CF6/FFFFFF?text=Promo+CariMakan',
      target_url: '/search?has_promo=true',
      sort_order: 1,
      is_active: true,
    },
  });
  console.log('✅ Banner seeded');

  console.log('\n🎉 Sample data seeding complete!');
  console.log('Login credentials:');
  console.log('  Admin: admin@carimakan.id / admin123');
  console.log('  Owner: owner@carimakan.id / owner123');
  console.log('  User:  user@carimakan.id  / user1234');
  process.exit(0);
}

seedSampleData().catch(err => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
