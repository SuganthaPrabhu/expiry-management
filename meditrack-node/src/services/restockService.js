class RestockService {
  /**
   * Evaluates whether a medicine needs to be restocked.
   * Logic: If stock < minimum_threshold AND expiry > 30 days
   * 
   * @param {number} stockQuantity 
   * @param {number} minimumThreshold 
   * @param {number} daysRemaining 
   * @returns {string|null} Recommendation message or null
   */
  getRestockRecommendation(stockQuantity, minimumThreshold, daysRemaining) {
    if (stockQuantity < minimumThreshold && daysRemaining > 30) {
      return "Recommended to restock this medicine";
    }
    return null;
  }
}

module.exports = new RestockService();
