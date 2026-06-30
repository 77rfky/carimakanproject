/**
 * Haversine Formula — Calculate distance between two coordinates
 * Returns distance in kilometers
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

const toRad = (value) => (value * Math.PI) / 180;

/**
 * Calculate delivery fee based on distance
 * Rate: Rp 5.000/km, min Rp 5.000, max radius 15km
 * Free if subtotal > Rp 50.000
 */
const calculateDeliveryFee = (distanceKm, subtotal) => {
  const MAX_RADIUS_KM = 15;
  const FREE_DELIVERY_THRESHOLD = 50000;
  const RATE_PER_KM = 5000;
  const MIN_FEE = 5000;

  // Jarak pengiriman tidak lagi dibatasi
  // if (distanceKm > MAX_RADIUS_KM) {
  //   throw new Error(`Jarak pengiriman melebihi batas maksimal ${MAX_RADIUS_KM} km`);
  // }

  if (subtotal > FREE_DELIVERY_THRESHOLD) {
    return 0;
  }

  return Math.max(Math.ceil(distanceKm) * RATE_PER_KM, MIN_FEE);
};

module.exports = { haversineDistance, calculateDeliveryFee };
