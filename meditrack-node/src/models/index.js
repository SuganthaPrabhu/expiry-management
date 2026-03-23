const sequelize = require('../config/database');
const User = require('./User');
const Medicine = require('./Medicine');
const Transaction = require('./Transaction');
const ExpiryAlert = require('./ExpiryAlert');

// Associations
Medicine.hasMany(Transaction, { foreignKey: 'medicine_id', as: 'transactions', onDelete: 'CASCADE' });
Transaction.belongsTo(Medicine, { foreignKey: 'medicine_id', as: 'medicine' });

Medicine.hasMany(ExpiryAlert, { foreignKey: 'medicine_id', as: 'expiryAlerts', onDelete: 'CASCADE' });
ExpiryAlert.belongsTo(Medicine, { foreignKey: 'medicine_id', as: 'medicine' });

module.exports = {
  sequelize,
  User,
  Medicine,
  Transaction,
  ExpiryAlert,
};
