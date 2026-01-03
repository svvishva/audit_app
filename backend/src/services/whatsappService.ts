import axios from 'axios';

export const sendWhatsAppMessage = async (to: string, message: string): Promise<boolean> => {
    // Check if credentials are set
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;

    if (!token || !phoneId) {
        console.warn('⚠️ WhatsApp credentials missing in .env. Falling back to mock.');
        console.log(`📲 [MOCK WHATSAPP] To: ${to} | Msg: ${message}`);
        return true;
    }

    try {
        const url = `https://graph.facebook.com/v17.0/${phoneId}/messages`;

        await axios.post(url, {
            messaging_product: 'whatsapp',
            to: to,
            type: 'text',
            text: { body: message }
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        console.log(`✅ [WHATSAPP SENT] To: ${to}`);
        return true;
    } catch (error: any) {
        console.error('❌ WhatsApp Send Failed:', error.response?.data || error.message);
        return false;
    }
};
