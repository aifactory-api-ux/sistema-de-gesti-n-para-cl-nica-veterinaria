import os
from typing import Optional
import httpx
from backend.src.config import settings


async def send_email_via_sendgrid(to_email: str, subject: str, content: str) -> None:
    """Send email using SendGrid API."""
    api_key = settings.SENDGRID_API_KEY
    from_email = settings.SENDGRID_FROM_EMAIL

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    data = {
        "personalizations": [
            {"to": [{"email": to_email}]}
        ],
        "from": {"email": from_email},
        "subject": subject,
        "content": [
            {
                "type": "text/plain",
                "value": content,
            }
        ],
    }

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post("https://api.sendgrid.com/v3/mail/send", json=data, headers=headers)
        response.raise_for_status()


async def compose_appointment_reminder_email(owner_name: str, pet_name: str, appointment_datetime: str) -> str:
    return (
        f"Hola {owner_name},\n\n"
        f"Este es un recordatorio para la próxima cita de {pet_name}.\n"
        f"Fecha y hora: {appointment_datetime}\n\n"
        f"Por favor, asegúrese de llegar a tiempo. ¡Gracias!\n"
        f"Clínica Veterinaria"
    )


async def compose_vaccination_due_email(owner_name: str, pet_name: str, due_date: str) -> str:
    return (
        f"Hola {owner_name},\n\n"
        f"Le informamos que la vacunación de {pet_name} está programada para el {due_date}.\n"
        f"Por favor, póngase en contacto para programar la cita.\n\n"
        f"Clínica Veterinaria"
    )
