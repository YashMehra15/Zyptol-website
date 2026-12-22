// Centralized product, pricing, and coupon configuration for Zyptol Home.
window.ZYPTOL_CONFIG = {
  products: {
    "Dishwash Gel": { price: 129, refillPrice: 79 },
    "Hand Wash": { price: 99, refillPrice: 79 },
    "Glass Cleaner": { price: 119, refillPrice: 79 },
    "Toilet Cleaner": { price: 129, refillPrice: 79 },
    "Floor Cleaner": { price: 149, refillPrice: 99 }
  },
  coupons: {
    "ZYPTOL10": { type: "percent", value: 10, minOrder: 499, description: "10% off orders ₹499+" },
    "CLEAN50": { type: "flat", value: 50, minOrder: 799, description: "₹50 off orders ₹799+" }
  },
  deliveryFee: 50,
  freeDeliveryThreshold: 1000,
  payment: { UPI: { discount: 0.03 }, COD: { discount: 0 }, Credit: { surcharge: 0.06 } }
};
