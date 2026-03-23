const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const expiryRiskService = require('../services/expiryRiskService');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/expiry', ensureAuthenticated, async (req, res) => {
  try {
    const { data: medicines, error } = await supabase
      .from('medicines')
      .select('expiry_date');

    if (error) {
      console.error('Error fetching from Supabase:', error);
      return res.status(500).json({ error: 'Failed to fetch analytics from Supabase' });
    }

    let stats = {
      totalMedicines: medicines.length,
      highRisk: 0,
      mediumRisk: 0,
      lowRisk: 0,
      safe: 0
    };

    medicines.forEach(med => {
      const days = expiryRiskService.getDaysRemaining(med.expiry_date);
      const risk = expiryRiskService.calculateRisk(days);
      
      if (risk === 'HIGH') stats.highRisk++;
      else if (risk === 'MEDIUM') stats.mediumRisk++;
      else if (risk === 'LOW') stats.lowRisk++;
      else stats.safe++;
    });

    res.json(stats);
  } catch (err) {
    console.error('Analytics API Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/test-telegram', ensureAuthenticated, async (req, res) => {
  try {
    const expiryScheduler = require('../services/expiryScheduler');
    await expiryScheduler.runExpirationCheck();
    
    // Add an explicit test message bypass if there are no high-risk medicines right now
    const telegramService = require('../services/whatsappService');
    const testMedicine = { name: "Test Panadol", batchNo: "TEST-123", expiryDate: new Date().toISOString().split('T')[0] };
    await telegramService.sendExpiryAlert(testMedicine, 1);
    
    res.json({ success: true, message: "Test alert triggered successfully" });
  } catch (err) {
    console.error('Test API Error:', err);
    res.status(500).json({ error: 'Failed to trigger test alert' });
  }
});

module.exports = router;
