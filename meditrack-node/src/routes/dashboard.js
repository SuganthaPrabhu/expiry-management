const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const medicineService = require('../services/medicineService');

// GET / -> redirect to dashboard
router.get('/', ensureAuthenticated, (req, res) => {
  res.redirect('/dashboard');
});

// GET /dashboard
router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const [totalMedicines, expiringSoon, lowStock, expiredCount, highRisk] = await Promise.all([
      medicineService.getTotalCount(),
      medicineService.getExpiringSoonCount(),
      medicineService.getLowStockCount(),
      medicineService.getExpiredCount(),
      medicineService.getHighRiskCount(),
    ]);

    res.render('dashboard', {
      totalMedicines,
      expiringSoon,
      lowStock,
      expiredCount,
      highRisk,
      user: req.user,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
