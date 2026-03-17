const { Op } = require('sequelize');
const { Medicine, Transaction } = require('../models');

/**
 * Save a medicine. If (name, batchNo) already exists, return existing one.
 */
async function save(data) {
  if (!data.id) {
    const existing = await Medicine.findOne({
      where: { name: data.name, batchNo: data.batchNo || null },
    });
    if (existing) {
      return existing;
    }
    data.createdAt = new Date().toISOString().split('T')[0];
  }
  if (data.id) {
    const med = await Medicine.findByPk(data.id);
    if (med) {
      await med.update(data);
      return med;
    }
  }
  return Medicine.create(data);
}

async function findAll() {
  return Medicine.findAll({ order: [['id', 'ASC']] });
}

async function findById(id) {
  return Medicine.findByPk(id);
}

async function findByGtin(gtin) {
  return Medicine.findOne({ where: { gtin }, order: [['id', 'DESC']] });
}

async function findByNameAndBatchNo(name, batchNo) {
  return Medicine.findOne({ where: { name, batchNo } });
}

async function deleteById(id) {
  return Medicine.destroy({ where: { id } });
}

// Dashboard Metrics
async function getTotalCount() {
  return Medicine.count();
}

async function getExpiringSoonCount() {
  const now = new Date().toISOString().split('T')[0];
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  return Medicine.count({
    where: {
      expiryDate: { [Op.between]: [now, future] },
    },
  });
}

async function getLowStockCount() {
  const medicines = await Medicine.findAll();
  return medicines.filter((m) => m.quantity < m.thresholdLimit).length;
}

async function getExpiredCount() {
  const now = new Date().toISOString().split('T')[0];
  return Medicine.count({
    where: {
      expiryDate: { [Op.lt]: now },
    },
  });
}

async function getHighRiskCount() {
  const medicines = await Medicine.findAll();
  let count = 0;
  for (const m of medicines) {
    const risk = await calculateRisk(m);
    if (risk === 'HIGH') count++;
  }
  return count;
}

/**
 * Calculate risk level for a medicine — identical logic to Java version.
 * Returns: 'EXPIRED', 'HIGH', 'MEDIUM', 'LOW'
 */
async function calculateRisk(medicine) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiryDate = new Date(medicine.expiryDate);
  expiryDate.setHours(0, 0, 0, 0);

  // 1. Expired check
  if (expiryDate < today) {
    return 'EXPIRED';
  }

  // 2. Quantity zero check
  if (medicine.quantity === 0) {
    return 'LOW';
  }

  let daysRemaining = Math.floor((expiryDate - today) / (1000 * 60 * 60 * 24));
  if (daysRemaining < 0) daysRemaining = 0;

  // Sales data
  const transactions = await Transaction.findAll({
    where: { medicineId: medicine.id },
  });

  const totalSales = transactions
    .filter((t) => t.type === 'SALE')
    .reduce((sum, t) => sum + t.quantity, 0);

  const daysTracked = transactions.reduce((max, t) => {
    const transDate = new Date(t.date);
    transDate.setHours(0, 0, 0, 0);
    const diff = Math.floor((today - transDate) / (1000 * 60 * 60 * 24));
    return Math.max(max, diff);
  }, 0) + 1; // +1 to avoid div by zero and count today

  const avgDailySales = totalSales / daysTracked;

  // 3. No sales check -> HIGH
  if (avgDailySales === 0) {
    return 'HIGH';
  }

  const projectedDaysToSell = medicine.quantity / avgDailySales;

  if (projectedDaysToSell > daysRemaining) {
    return 'HIGH';
  } else if (Math.abs(projectedDaysToSell - daysRemaining) <= 5) {
    return 'MEDIUM';
  } else {
    return 'LOW';
  }
}

module.exports = {
  save,
  findAll,
  findById,
  findByGtin,
  findByNameAndBatchNo,
  deleteById,
  getTotalCount,
  getExpiringSoonCount,
  getLowStockCount,
  getExpiredCount,
  getHighRiskCount,
  calculateRisk,
};
