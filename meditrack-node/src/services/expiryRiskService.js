class ExpiryRiskService {
  /**
   * Calculates the expiry risk level based on the number of days remaining.
   * @param {number} daysRemaining
   * @returns {string} HIGH, MEDIUM, LOW, or SAFE
   */
  calculateRisk(daysRemaining) {
    if (daysRemaining <= 3) {
      return 'HIGH';
    } else if (daysRemaining <= 7) {
      return 'MEDIUM';
    } else if (daysRemaining <= 30) {
      return 'LOW';
    } else {
      return 'SAFE';
    }
  }

  /**
   * Calculates days remaining from today until the expiry date
   * @param {Date|string} expiryDate 
   * @returns {number} days remaining
   */
  getDaysRemaining(expiryDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    
    const expDate = new Date(expiryDate);
    expDate.setHours(0, 0, 0, 0);

    const diffTime = expDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  }
}

module.exports = new ExpiryRiskService();
