const { Medicine, Transaction } = require('../models');

async function recordAdd(medicineId, quantity) {
  const medicine = await Medicine.findByPk(medicineId);
  if (!medicine) {
    throw new Error('Medicine not found: ' + medicineId);
  }

  medicine.quantity = (medicine.quantity || 0) + quantity;
  await medicine.save();

  return Transaction.create({
    medicineId: medicine.id,
    type: 'ADD',
    quantity,
    date: new Date().toISOString().split('T')[0],
  });
}

async function recordSale(medicineId, quantity) {
  const medicine = await Medicine.findByPk(medicineId);
  if (!medicine) {
    throw new Error('Medicine not found: ' + medicineId);
  }

  if (medicine.quantity < quantity) {
    throw new Error('Insufficient stock for sale');
  }

  medicine.quantity = medicine.quantity - quantity;
  await medicine.save();

  return Transaction.create({
    medicineId: medicine.id,
    type: 'SALE',
    quantity,
    date: new Date().toISOString().split('T')[0],
  });
}

async function calculateAverageDailySales(medicineId) {
  const transactions = await Transaction.findAll({
    where: { medicineId },
  });

  const totalSales = transactions
    .filter((t) => t.type === 'SALE')
    .reduce((sum, t) => sum + t.quantity, 0);

  if (transactions.length === 0) return 0.0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysTracked = transactions.reduce((max, t) => {
    const transDate = new Date(t.date);
    transDate.setHours(0, 0, 0, 0);
    const diff = Math.floor((today - transDate) / (1000 * 60 * 60 * 24));
    return Math.max(max, diff);
  }, 0) + 1;

  return totalSales / daysTracked;
}

module.exports = {
  recordAdd,
  recordSale,
  calculateAverageDailySales,
};
