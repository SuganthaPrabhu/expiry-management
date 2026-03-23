const cron = require('node-cron');
const supabase = require('../config/supabaseClient');
const expiryRiskService = require('./expiryRiskService');
const telegramService = require('./whatsappService'); 
const { ExpiryAlert } = require('../models');

class ExpiryScheduler {
  constructor() {
    this.init();
  }

  init() {
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
      console.log('--- Running Daily Expiry Monitoring Agent ---');
      await this.runExpirationCheck();
    });
    console.log('🤖 AI Expiry Monitoring Agent securely attached (Runs daily at 9:00 AM)');
  }

  /**
   * Steps:
   * 1. Fetch medicines from Supabase table "medicines"
   * 2. Calculate expiry risk
   * 3. If risk = HIGH, Send Telegram alert & Save alert history
   */
  async runExpirationCheck() {
    try {
      // 1. Fetch medicines from Supabase directly via REST client
      const { data: medicines, error } = await supabase
        .from('medicines')
        .select('*');

      if (error) {
        console.error("Agent failed to fetch medicines from Supabase:", error);
        return;
      }

      for (const medicine of medicines) {
        // 2. Calculate expiry risk
        const daysRemaining = expiryRiskService.getDaysRemaining(medicine.expiry_date);
        const riskLevel = expiryRiskService.calculateRisk(daysRemaining);

        // Map column names to JS camelCase for the notification formatting
        const mappedMedicine = {
          id: medicine.id,
          name: medicine.name,
          batchNo: medicine.batch_no,
          expiryDate: medicine.expiry_date
        };

        // 3. If risk = HIGH
        if (riskLevel === 'HIGH') {
          console.log(`[ALERT] High Risk Detected for: ${medicine.name} (${daysRemaining} days left)`);
          
          // 4. Send Telegram alert
          const messageSent = await telegramService.sendExpiryAlert(mappedMedicine, daysRemaining);

          // 5. Save alert history
          const message = `⚠ MediTrack Expiry Alert\nMedicine: ${medicine.name}\nBatch: ${medicine.batch_no}\nExpiry Date: ${medicine.expiry_date}\nStatus: HIGH RISK\nOnly ${daysRemaining} days left.`;
          
          await ExpiryAlert.create({
            medicineId: medicine.id,
            riskLevel: 'HIGH',
            message: message
          });
        }
      }
      console.log('--- Expiry Monitoring Agent Finished ---');
    } catch (err) {
      console.error("Critical error in ExpiryScheduler:", err);
    }
  }
}

module.exports = new ExpiryScheduler();
