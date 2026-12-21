// Centralized product, pricing, and coupon configuration for Zyptol Home.
window.ZYPTOL_CONFIG = {
  products: {
    "Dishwash Gel": { price: 199, refillPrice: 99 },
    "Hand Wash": { price: 149, refillPrice: 99 },
    "Glass Cleaner": { price: 179, refillPrice: 99 },
    "Toilet Cleaner": { price: 189, refillPrice: 99 },
    "Floor Cleaner": { price: 229, refillPrice: 119 }
  },
  coupons: {
    "ZYPTOL10": { type: "percent", value: 10, minOrder: 499, description: "10% off orders ₹499+" },
    "CLEAN50": { type: "flat", value: 50, minOrder: 799, description: "₹50 off orders ₹799+" }
  },
  deliveryFee: 50,
  freeDeliveryThreshold: 1000,
  payment: { UPI: { discount: 0.03 }, COD: { discount: 0 }, Credit: { surcharge: 0.06 } }
};
