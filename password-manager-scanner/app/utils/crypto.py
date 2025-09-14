import base64
import os
import hashlib
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.backends import default_backend
from cryptography.fernet import Fernet
from app.config import settings

def generate_salt():
    return os.urandom(16).hex()

def hash_password(password: str, salt: str):
    """Hash a password with a given salt using SHA-256"""
    return hashlib.sha256((password + salt).encode()).hexdigest()

def verify_password(plain_password: str, hashed_password: str, salt: str):
    """Verify a password against a hash and salt"""
    return hash_password(plain_password, salt) == hashed_password

def derive_key_from_password(password: str, salt: str):
    """Derive a key from password and salt using PBKDF2"""
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=bytes.fromhex(salt),
        iterations=100000,
        backend=default_backend()
    )
    key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
    return key

def encrypt_password(password: str, master_password: str, salt: str):
    """Encrypt a password using the master password and salt"""
    key = derive_key_from_password(master_password, salt)
    f = Fernet(key)
    iv = os.urandom(16).hex()  # Initialization vector
    encrypted = f.encrypt(password.encode())
    return encrypted.decode(), iv

def decrypt_password(encrypted_password: str, master_password: str, salt: str):
    """Decrypt a password using the master password and salt"""
    key = derive_key_from_password(master_password, salt)
    f = Fernet(key)
    try:
        decrypted = f.decrypt(encrypted_password.encode())
        return decrypted.decode()
    except Exception as e:
        raise ValueError("Decryption failed, possibly wrong master password")