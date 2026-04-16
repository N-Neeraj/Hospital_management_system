from twilio.rest import Client
import os
from core.config import settings
import logging

logger = logging.getLogger(__name__)

class TwilioService:
    def __init__(self):
        self.account_sid = settings.TWILIO_ACCOUNT_SID
        self.auth_token = settings.TWILIO_AUTH_TOKEN
        self.whatsapp_number = settings.TWILIO_WHATSAPP_NUMBER
        if self.account_sid and self.auth_token:
            self.client = Client(self.account_sid, self.auth_token)
        else:
            self.client = None
            logger.warning("Twilio credentials not fully provided. WhatsApp messaging will be skipped.")

    def send_whatsapp_message(self, to: str, body: str):
        if not self.client or not self.whatsapp_number:
            logger.warning(f"Simulated sending WhatsApp to {to}: {body}")
            return
            
        try:
            # Twilio WhatsApp numbers must be prefixed with 'whatsapp:'
            from_number = f"whatsapp:{self.whatsapp_number}" if not self.whatsapp_number.startswith("whatsapp:") else self.whatsapp_number
            to_number = f"whatsapp:{to}" if not to.startswith("whatsapp:") else to
            
            message = self.client.messages.create(
                from_=from_number,
                body=body,
                to=to_number
            )
            logger.info(f"Message sent to {to}, SID: {message.sid}")
            return message.sid
        except Exception as e:
            logger.error(f"Error sending WhatsApp message: {e}")
            return None

twilio_service = TwilioService()
