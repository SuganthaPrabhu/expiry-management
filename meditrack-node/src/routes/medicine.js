const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureAdmin } = require('../middleware/auth');
const medicineService = require('../services/medicineService');
const transactionService = require('../services/transactionService');

// GET /medicine - list all medicines with risk levels
router.get('/medicine', ensureAuthenticated, async (req, res) => {
  try {
    const medicines = await medicineService.findAll();
    const risks = {};
    for (const m of medicines) {
      try {
        risks[m.id] = await medicineService.calculateRisk(m);
      } catch (e) {
        risks[m.id] = 'UNKNOWN';
      }
    }
    res.render('inventory', {
      medicines,
      risks,
      error: req.flash('error')[0] || null,
      user: req.user,
    });
  } catch (err) {
    console.error('Medicine list error:', err);
    res.status(500).send('Server error');
  }
});

// GET /medicine/add - show add form
router.get('/medicine/add', ensureAuthenticated, (req, res) => {
  res.render('add-medicine', {
    medicine: {},
    errors: {},
    error: req.flash('error')[0] || null,
    user: req.user,
  });
});

// POST /medicine/save - save a new medicine
router.post('/medicine/save', ensureAuthenticated, async (req, res) => {
  try {
    const { name, gtin, batchNo, quantity, expiryDate, thresholdLimit, supplier } = req.body;

    // Basic validation
    const errors = {};
    if (!name || name.trim() === '') errors.name = 'Name is required';
    if (!expiryDate) errors.expiryDate = 'Expiry date is required';
    if (!thresholdLimit || parseInt(thresholdLimit) < 1) errors.thresholdLimit = 'Threshold must be at least 1';
    if (quantity && parseInt(quantity) < 0) errors.quantity = 'Quantity cannot be negative';

    if (Object.keys(errors).length > 0) {
      return res.render('add-medicine', {
        medicine: req.body,
        errors,
        error: null,
        user: req.user,
      });
    }

    const medicineData = {
      name: name.trim(),
      gtin: gtin || null,
      batchNo: batchNo || null,
      quantity: parseInt(quantity) || 0,
      expiryDate,
      thresholdLimit: parseInt(thresholdLimit),
      supplier: supplier || null,
    };

    const savedMedicine = await medicineService.save(medicineData);
    await transactionService.recordAdd(savedMedicine.id, medicineData.quantity);

    res.redirect('/medicine');
  } catch (err) {
    console.error('Save medicine error:', err);
    req.flash('error', 'Failed to save medicine. Check if (Name, Batch) is unique.');
    res.redirect('/medicine/add');
  }
});

// POST /medicine/sale/:id - record a sale
router.post('/medicine/sale/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const quantity = parseInt(req.body.quantity);
    await transactionService.recordSale(id, quantity);
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/medicine');
});

// GET /medicine/delete/:id - delete (admin only)
router.get('/medicine/delete/:id', ensureAuthenticated, ensureAdmin, async (req, res) => {
  try {
    await medicineService.deleteById(parseInt(req.params.id));
  } catch (err) {
    req.flash('error', err.message);
  }
  res.redirect('/medicine');
});

module.exports = router;
