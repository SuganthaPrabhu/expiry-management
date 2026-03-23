const axios = require('axios');

class TelegramService {
  /**
   * Sends a Telegram message via official Bot API
   * @param {Object} medicine
   * @param {number} daysRemaining
   */
  async sendExpiryAlert(medicine, daysRemaining) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId || botToken === 'YOUR_BOT_TOKEN_HERE') {
      console.warn("Telegram Alert blocked: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured in .env");
      return false;
    }

    const message = `
⚠ *MediTrack Expiry Alert*

Medicine: ${medicine.name}
Batch: ${medicine.batchNo || 'N/A'}
Expiry Date: ${medicine.expiryDate}

Status: *HIGH RISK*

Only ${daysRemaining} days left.

Please remove this medicine from inventory immediately.
    `.trim();

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

    try {
      const response = await axios.post(url, {
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown'
      });
      
      if (response.status === 200) {
        console.log(`Telegram alert sent successfully for ${medicine.name}`);
        return true;
      }
    } catch (error) {
      console.error("Failed to send Telegram alert:", error.message);
      return false;
    }
  }
}

module.exports = new TelegramService();
