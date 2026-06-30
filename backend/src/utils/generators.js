/**
 * Generate unique order number (e.g. CM-20240101-ABCD12)
 */
const generateOrderNumber = () => {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  
  const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  return `CM-${yyyy}${mm}${dd}-${randomChars}`;
};

module.exports = { generateOrderNumber };
