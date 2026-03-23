const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ExpiryAlert = sequelize.define('ExpiryAlert', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  medicineId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'medicine_id',
  },
  alertTime: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'alert_time',
  },
  riskLevel: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'risk_level',
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'expiry_alerts',
  timestamps: false,
});

module.exports = ExpiryAlert;
