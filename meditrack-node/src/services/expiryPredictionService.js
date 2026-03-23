class ExpiryPredictionService {
  /**
   * Predicts the probability that medicines will expire before selling.
   * Logic: if (stock / avgDailySales > daysRemaining) -> HIGH waste risk.
   * 
   * @param {number} stockQuantity 
   * @param {number} avgDailySales 
   * @param {number} daysRemaining 
   * @returns {string} HIGH or LOW waste risk
   */
  calculateWasteRisk(stockQuantity, avgDailySales, daysRemaining) {
    if (!avgDailySales || avgDailySales <= 0) {
      // If there are no sales yet, waste risk depends entirely on days remaining relative to stock size.
      // Default to LOW unless expiry is very close.
      return daysRemaining <= 30 ? 'HIGH' : 'LOW'; 
    }

    const daysToSellOut = stockQuantity / avgDailySales;

    if (daysToSellOut > daysRemaining) {
      return 'HIGH';
    } else {
      return 'LOW';
    }
  }
}

module.exports = new ExpiryPredictionService();
