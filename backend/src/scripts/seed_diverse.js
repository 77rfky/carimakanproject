require('dotenv').config();
const { sequelize, User, Role, Restaurant, Category, Food, FlashSale, FlashSaleItem } = require('../models');
const { Op } = require('sequelize');

const diverseData = [
  {
    ownerName: 'Pak Budi', email: 'owner1@carimakan.id', restoName: 'Sate Khas Senayan Asli', 
    desc: 'Menyajikan sate bumbu kacang kental dan gurih khas Senayan.',
    foods: [
      { name: 'Sate Ayam Madura', price: 35000, cat: 'Ayam & Bebek' },
      { name: 'Sate Kambing Muda', price: 45000, cat: 'Nasi & Lauk' },
      { name: 'Lontong Sayur', price: 15000, cat: 'Nasi & Lauk' }
    ]
  },
  {
    ownerName: 'Bu Tejo', email: 'owner2@carimakan.id', restoName: 'Gudeg Bu Tejo Jogja', 
    desc: 'Gudeg manis legit asli Jogja dengan krecek pedas.',
    foods: [
      { name: 'Nasi Gudeg Komplit', price: 28000, cat: 'Nasi & Lauk' },
      { name: 'Gudeg Krecek Telur', price: 20000, cat: 'Nasi & Lauk' },
      { name: 'Es Teh Manis', price: 5000, cat: 'Minuman' }
    ]
  },
  {
    ownerName: 'Koh Ahong', email: 'owner3@carimakan.id', restoName: 'Bakmi Keriting Koh Ahong', 
    desc: 'Bakmi kenyal dengan topping ayam jamur lezat.',
    foods: [
      { name: 'Bakmi Ayam Jamur', price: 25000, cat: 'Mie & Bakso' },
      { name: 'Pangsit Rebus', price: 15000, cat: 'Snack' },
      { name: 'Es Jeruk Sonkit', price: 10000, cat: 'Minuman' }
    ]
  },
  {
    ownerName: 'Mas Yanto', email: 'owner4@carimakan.id', restoName: 'Bebek Goreng H. Yanto', 
    desc: 'Bebek goreng dengan sambal korek yang bikin nagih.',
    foods: [
      { name: 'Bebek Goreng Kremes', price: 30000, cat: 'Ayam & Bebek' },
      { name: 'Ayam Kampung Goreng', price: 25000, cat: 'Ayam & Bebek' },
      { name: 'Ati Ampela Goreng', price: 10000, cat: 'Ayam & Bebek' }
    ]
  },
  {
    ownerName: 'Mbak Rini', email: 'owner5@carimakan.id', restoName: 'Seafood Mutiara Laut', 
    desc: 'Olahan hasil laut segar setiap hari dengan bumbu rahasia.',
    foods: [
      { name: 'Kepiting Saus Padang', price: 85000, cat: 'Seafood' },
      { name: 'Cumi Goreng Tepung', price: 35000, cat: 'Seafood' },
      { name: 'Kerang Dara Saus Tiram', price: 25000, cat: 'Seafood' }
    ]
  },
  {
    ownerName: 'Kang Ujang', email: 'owner6@carimakan.id', restoName: 'Sunda Pisan euy', 
    desc: 'Masakan khas Sunda prasmanan, lalapan sepuasnya.',
    foods: [
      { name: 'Nasi Timbel Komplit', price: 35000, cat: 'Nasi & Lauk' },
      { name: 'Sayur Asem', price: 10000, cat: 'Nasi & Lauk' },
      { name: 'Ikan Gurame Bakar', price: 55000, cat: 'Seafood' }
    ]
  },
  {
    ownerName: 'Chef Mario', email: 'owner7@carimakan.id', restoName: 'Pizzeria Roma', 
    desc: 'Pizza Italia tipis klasik dibakar dengan tungku kayu.',
    foods: [
      { name: 'Pizza Margherita', price: 65000, cat: 'Pizza & Pasta' },
      { name: 'Spaghetti Aglio Olio', price: 45000, cat: 'Pizza & Pasta' },
      { name: 'Tiramisu', price: 30000, cat: 'Dessert' }
    ]
  },
  {
    ownerName: 'Daeng Jamal', email: 'owner8@carimakan.id', restoName: 'Coto Makassar Daeng', 
    desc: 'Coto Makassar kuah kental dengan burasa.',
    foods: [
      { name: 'Coto Makassar Campur', price: 35000, cat: 'Nasi & Lauk' },
      { name: 'Es Pisang Ijo', price: 20000, cat: 'Dessert' },
      { name: 'Burasa', price: 5000, cat: 'Snack' }
    ]
  },
  {
    ownerName: 'Uda Buyung', email: 'owner9@carimakan.id', restoName: 'Nasi Padang Salero', 
    desc: 'Nasi Padang asli Minang, bumbu meresap sempurna.',
    foods: [
      { name: 'Rendang Daging Sapi', price: 20000, cat: 'Nasi & Lauk' },
      { name: 'Ayam Pop', price: 18000, cat: 'Ayam & Bebek' },
      { name: 'Dendeng Balado', price: 22000, cat: 'Nasi & Lauk' }
    ]
  },
  {
    ownerName: 'Bang Ocit', email: 'owner10@carimakan.id', restoName: 'Soto Betawi Bang Ocit', 
    desc: 'Soto kuah susu campur santan yang sangat gurih.',
    foods: [
      { name: 'Soto Daging Betawi', price: 35000, cat: 'Nasi & Lauk' },
      { name: 'Soto Campur (Oseng)', price: 40000, cat: 'Nasi & Lauk' },
      { name: 'Emping', price: 5000, cat: 'Snack' }
    ]
  },
  {
    ownerName: 'Pakde Kumis', email: 'owner11@carimakan.id', restoName: 'Bakso Urat Pakde Kumis', 
    desc: 'Bakso urat super besar dengan tetelan melimpah.',
    foods: [
      { name: 'Bakso Jumbo Tetelan', price: 25000, cat: 'Mie & Bakso' },
      { name: 'Mie Yamin Manis', price: 15000, cat: 'Mie & Bakso' },
      { name: 'Kerupuk Pangsit', price: 3000, cat: 'Snack' }
    ]
  },
  {
    ownerName: 'Oppa Lee', email: 'owner12@carimakan.id', restoName: 'Seoul Street Food', 
    desc: 'Jajanan asli Korea, serasa di Myeongdong.',
    foods: [
      { name: 'Tteokbokki Spicy', price: 30000, cat: 'Snack' },
      { name: 'Corndog Mozzarella', price: 20000, cat: 'Snack' },
      { name: 'Kimbap', price: 25000, cat: 'Nasi & Lauk' }
    ]
  },
  {
    ownerName: 'Tante Sisca', email: 'owner13@carimakan.id', restoName: 'Sweet Tooth Dessert', 
    desc: 'Kue dan pastry manis untuk menemanimu bersantai.',
    foods: [
      { name: 'Choco Lava Cake', price: 25000, cat: 'Dessert' },
      { name: 'Strawberry Cheese Tart', price: 35000, cat: 'Dessert' },
      { name: 'Macaron Box', price: 50000, cat: 'Dessert' }
    ]
  },
  {
    ownerName: 'Bro Mike', email: 'owner14@carimakan.id', restoName: 'Burger Bross', 
    desc: 'Smash burger dengan roti brioche lembut.',
    foods: [
      { name: 'Double Cheese Smash Burger', price: 45000, cat: 'Burger & Sandwich' },
      { name: 'Chicken Sandwich', price: 35000, cat: 'Burger & Sandwich' },
      { name: 'Truffle Fries', price: 25000, cat: 'Snack' }
    ]
  },
  {
    ownerName: 'Mbak Dita', email: 'owner15@carimakan.id', restoName: 'Kopi Senja Menanti', 
    desc: 'Kopi artisan dan pastry, tempat nongkrong asik.',
    foods: [
      { name: 'Iced Caramel Macchiato', price: 28000, cat: 'Minuman' },
      { name: 'Kopi Susu Gula Aren', price: 20000, cat: 'Minuman' },
      { name: 'Butter Croissant', price: 18000, cat: 'Snack' }
    ]
  }
];

async function seedDiverse() {
  console.log('Cleaning up old dummy restaurants...');
  
  // Find users created in the previous run
  const oldUsers = await User.findAll({ where: { name: { [Op.like]: 'Owner Resto %' } } });
  const oldUserIds = oldUsers.map(u => u.id);
  
  if (oldUserIds.length > 0) {
    const oldRestos = await Restaurant.findAll({ where: { owner_id: { [Op.in]: oldUserIds } } });
    const oldRestoIds = oldRestos.map(r => r.id);
    
    if (oldRestoIds.length > 0) {
      await Food.destroy({ where: { restaurant_id: { [Op.in]: oldRestoIds } }, force: true });
      await Restaurant.destroy({ where: { id: { [Op.in]: oldRestoIds } }, force: true });
    }
    await User.destroy({ where: { id: { [Op.in]: oldUserIds } }, force: true });
  }

  // Also clean up if there were any partial re-runs of this script
  const newEmails = diverseData.map(d => d.email);
  const existingNewUsers = await User.findAll({ where: { email: { [Op.in]: newEmails } } });
  if (existingNewUsers.length > 0) {
    const existingIds = existingNewUsers.map(u => u.id);
    const existingRestos = await Restaurant.findAll({ where: { owner_id: { [Op.in]: existingIds } } });
    if (existingRestos.length > 0) {
      const restoIds = existingRestos.map(r => r.id);
      await Food.destroy({ where: { restaurant_id: { [Op.in]: restoIds } }, force: true });
      await Restaurant.destroy({ where: { id: { [Op.in]: restoIds } }, force: true });
    }
    await User.destroy({ where: { id: { [Op.in]: existingIds } }, force: true });
  }

  console.log('Seeding diverse restaurants...');
  const ownerRole = await Role.findOne({ where: { name: 'owner' } });
  const allCats = await Category.findAll();
  
  const getCatId = (name) => {
    const f = allCats.find(c => c.name === name);
    return f ? f.id : allCats[0].id;
  };

  for (let i = 0; i < diverseData.length; i++) {
    const data = diverseData[i];
    
    const owner = await User.create({
      name: data.ownerName,
      email: data.email,
      password: 'password123',
      role_id: ownerRole.id,
      is_verified: true,
      is_active: true,
    });
    
    const resto = await Restaurant.create({
      owner_id: owner.id,
      name: data.restoName,
      slug: data.restoName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
      description: data.desc,
      full_address: `Jalan ${data.ownerName.split(' ')[1] || 'Baru'} No. ${i+1}, Kota Pusat`,
      city: 'Jakarta',
      is_open: true,
      is_verified: true,
      rating_average: (Math.random() * (5 - 4) + 4).toFixed(1), // 4.0 to 5.0
    });
    
    for (let j = 0; j < data.foods.length; j++) {
      const f = data.foods[j];
      const images = [
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
      ];
      
      await Food.create({
        restaurant_id: resto.id,
        category_id: getCatId(f.cat),
        name: f.name,
        slug: f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        price: f.price,
        stock: 50,
        is_available: true,
        image: images[j % images.length],
        rating_average: (Math.random() * (5 - 4.2) + 4.2).toFixed(1),
        total_sold: Math.floor(Math.random() * 500) + 10,
      });
    }
    console.log(`✅ Seeded: ${data.restoName} with ${data.foods.length} menus.`);
  }
  
  console.log('All 15 diverse restaurants and their authentic foods have been seeded!');
}

seedDiverse().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1) });
