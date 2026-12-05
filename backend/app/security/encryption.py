"""
MailSentra AI - Credential Encryption Utility
Encrypts and decrypts OAuth tokens stored in the database using AES-128/Fernet.
"""

import base64
import os
from cryptography.fernet import Fernet
from flask import current_app


def get_cipher():
    """Retrieve or initialize Fernet cipher using configured secret key."""
    try:
        raw_key = current_app.config.get('ENCRYPTION_KEY')
    except RuntimeError:
        # Fallback when outside app context
        raw_key = os.environ.get('ENCRYPTION_KEY', 'x_3sY-1PqI9p0eS3d8R-t6w7y8U9i0O1p2A3s4D5f6g=')

    if not raw_key:
        raw_key = 'x_3sY-1PqI9p0eS3d8R-t6w7y8U9i0O1p2A3s4D5f6g='

    # Ensure key is valid 32-byte base64 string
    key_bytes = raw_key.encode('utf-8')
    try:
        return Fernet(key_bytes)
    except Exception:
        # If improperly formatted, pad/encode to 32 bytes
        padded = base64.urlsafe_b64encode(raw_key.ljust(32)[:32].encode('utf-8'))
        return Fernet(padded)


def encrypt_token(token_str: str) -> str:
    """Encrypt plain text token or json string into base64 ciphertext."""
    if not token_str:
        return ""
    cipher = get_cipher()
    encrypted_bytes = cipher.encrypt(token_str.encode('utf-8'))
    return encrypted_bytes.decode('utf-8')


def decrypt_token(encrypted_str: str) -> str:
    """Decrypt base64 ciphertext back into original plaintext token."""
    if not encrypted_str:
        return ""
    cipher = get_cipher()
    try:
        decrypted_bytes = cipher.decrypt(encrypted_str.encode('utf-8'))
        return decrypted_bytes.decode('utf-8')
    except Exception as e:
        # If decryption fails (e.g., token was stored plain in test or key rotated)
        return encrypted_str
