const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const barcodeService = require('../services/barcodeService');
const medicineService = require('../services/medicineService');

// Registry of known medicines for the MVP "Wow" factor
const GLOBAL_REGISTRY = {
  '8901117254008': {
    name: 'Paracip-500 (Paracetamol 500mg)',
    supplier: 'CIPLA LTD.',
    thresholdLimit: '50',
    batchNo: 'CP21083',
    expiryDate: '2025-06-30',
  },
  '5012345678901': {
    name: 'Amoxicillin 250mg',
    supplier: 'GlaxoSmithKline',
    thresholdLimit: '30',
  },
};

// POST /scan/parse -> JSON
router.post('/scan/parse', ensureAuthenticated, async (req, res) => {
  try {
    const barcode = req.body.barcode;
    console.log('Received barcode for parsing:', barcode);

    const result = barcodeService.parse(barcode);

    const gtin = result.gtin;
    if (gtin) {
      // 1. Try local database (Inventory)
      const existing = await medicineService.findByGtin(gtin);
      if (existing) {
        if (!result.name) result.name = existing.name;
        if (!result.supplier) result.supplier = existing.supplier;
        if (!result.thresholdLimit) result.thresholdLimit = String(existing.thresholdLimit);
        if (!result.batchNo) result.batchNo = existing.batchNo;
        if (!result.expiryDate) result.expiryDate = existing.expiryDate;
      }
      // 2. Try Global Registry
      else if (GLOBAL_REGISTRY[gtin]) {
        const info = GLOBAL_REGISTRY[gtin];
        Object.keys(info).forEach((key) => {
          if (!result[key]) result[key] = info[key];
        });
      }
      // 3. Fallback generic display
      else if (gtin.length >= 8) {
        if (!result.name) result.name = 'New Item (' + gtin + ')';
        if (!result.supplier) result.supplier = 'External Registry';
        if (!result.thresholdLimit) result.thresholdLimit = '10';
      }
    }

    console.log('Final response for scanner:', result);
    res.json(result);
  } catch (err) {
    console.error('Scan parse error:', err);
    res.status(500).json({ error: 'Failed to parse barcode' });
  }
});

module.exports = router;
