require('dotenv').config();
const { sequelize, User, Role, Restaurant, Category, Food } = require('../models');
const { Op } = require('sequelize');
const https = require('https');

// Helper to fetch JSON from URL
const fetchJson = (url) => {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve({ meals: null }); // ignore parse errors
        }
      });
    }).on('error', reject);
  });
};

// Helper to extract YouTube ID
const getYoutubeVideoId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&]{11})/);
  return match ? match[1] : null;
};

async function seedTheMealDB() {
  console.log('🔄 Menghapus data makanan lama (foods, cart_items, dll)...');
  
  // Karena ada foreign key dari carts dan cart_items, kita perlu drop isi tabel tersebut dulu
  try {
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0;');
    await sequelize.query('TRUNCATE TABLE cart_items;');
    await sequelize.query('TRUNCATE TABLE carts;');
    await sequelize.query('TRUNCATE TABLE order_items;');
    await sequelize.query('TRUNCATE TABLE payments;');
    await sequelize.query('TRUNCATE TABLE payment_logs;');
    await sequelize.query('TRUNCATE TABLE orders;');
    await sequelize.query('TRUNCATE TABLE foods;');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1;');
    console.log('✅ Tabel makanan dan transaksi berhasil di-reset.');
  } catch (err) {
    console.error('⚠️ Gagal reset tabel, pastikan tidak ada proses yang lock tabel:', err.message);
  }

  // Get all restaurants and categories
  const restaurants = await Restaurant.findAll();
  if (restaurants.length === 0) {
    console.error('❌ Tidak ada restoran! Harap jalankan node src/scripts/seed_diverse.js terlebih dahulu.');
    process.exit(1);
  }
  
  const allCats = await Category.findAll();
  const getCatId = (name) => {
    const f = allCats.find(c => c.name.toLowerCase().includes(name.toLowerCase()));
    return f ? f.id : allCats[0].id; // Fallback to first category
  };

  console.log('🌍 Mengambil data dari TheMealDB API...');
  
  const searchLetters = ['a', 'b', 'c', 'p', 's', 'm'];
  let allMeals = [];
  
  for (const letter of searchLetters) {
    console.log(`Fetching meals starting with '${letter}'...`);
    const res = await fetchJson(`https://www.themealdb.com/api/json/v1/1/search.php?s=${letter}`);
    if (res && res.meals) {
      allMeals = allMeals.concat(res.meals);
    }
  }
  
  // Remove duplicates
  const uniqueMealsMap = new Map();
  allMeals.forEach(m => uniqueMealsMap.set(m.idMeal, m));
  const uniqueMeals = Array.from(uniqueMealsMap.values());
  
  console.log(`✅ Berhasil mengambil ${uniqueMeals.length} makanan unik.`);
  
  // Map MealDB categories to our categories
  const categoryMap = {
    'Beef': 'Ayam & Bebek', // just fallback
    'Chicken': 'Ayam & Bebek',
    'Dessert': 'Dessert',
    'Lamb': 'Nasi & Lauk',
    'Miscellaneous': 'Snack',
    'Pasta': 'Pizza & Pasta',
    'Pork': 'Nasi & Lauk',
    'Seafood': 'Seafood',
    'Side': 'Snack',
    'Starter': 'Snack',
    'Vegan': 'Nasi & Lauk',
    'Vegetarian': 'Nasi & Lauk',
    'Breakfast': 'Sarapan',
    'Goat': 'Nasi & Lauk'
  };

  console.log('🚀 Mulai memasukkan data makanan ke database...');
  
  let mealIndex = 0;
  for (let i = 0; i < uniqueMeals.length; i++) {
    const meal = uniqueMeals[i];
    
    // Parse ingredients
    const ingredients = [];
    for (let j = 1; j <= 20; j++) {
      const ing = meal[`strIngredient${j}`];
      const meas = meal[`strMeasure${j}`];
      if (ing && ing.trim() !== '') {
        ingredients.push({
          name: ing.trim(),
          measure: meas ? meas.trim() : ''
        });
      }
    }
    
    const ytId = getYoutubeVideoId(meal.strYoutube);
    const embedUrl = ytId ? `https://www.youtube.com/embed/${ytId}` : null;
    
    // Round price between 20k to 100k
    const price = Math.floor(Math.random() * (100 - 20) + 20) * 1000;
    
    // Assign to a round-robin restaurant
    const resto = restaurants[mealIndex % restaurants.length];
    
    // Map category
    const mappedCatName = categoryMap[meal.strCategory] || 'Nasi & Lauk';
    const catId = getCatId(mappedCatName);
    
    await Food.create({
      restaurant_id: resto.id,
      category_id: catId,
      name: meal.strMeal,
      slug: meal.strMeal.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now() + i,
      description: meal.strInstructions ? meal.strInstructions.substring(0, 500) + '...' : 'Lezat dan nikmat.',
      price: price,
      promo_price: Math.random() > 0.7 ? price - 5000 : null,
      image: meal.strMealThumb,
      ingredients: JSON.stringify(ingredients),
      recipe_video: embedUrl,
      stock: Math.floor(Math.random() * 50) + 10,
      is_available: true,
      rating_average: (Math.random() * (5 - 4.2) + 4.2).toFixed(1),
      total_sold: Math.floor(Math.random() * 500) + 10,
    });
    
    mealIndex++;
  }
  
  console.log(`🎉 Berhasil memasukkan ${uniqueMeals.length} makanan beserta ingredients & video resep ke database!`);
  process.exit(0);
}

seedTheMealDB().catch(e => {
  console.error(e);
  process.exit(1);
});
