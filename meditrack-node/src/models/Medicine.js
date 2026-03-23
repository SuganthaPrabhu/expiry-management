const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Medicine = sequelize.define('Medicine', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  gtin: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  batchNo: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'batch_no',
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
  },
  expiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'expiry_date',
  },
  thresholdLimit: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    field: 'threshold_limit',
  },
  supplier: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'created_at',
  },
  avgDailySales: {
    type: DataTypes.FLOAT,
    allowNull: true,
    defaultValue: 0,
    field: 'avg_daily_sales',
  },
}, {
  tableName: 'medicines',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['name', 'batch_no'],
    },
  ],
});

module.exports = Medicine;
