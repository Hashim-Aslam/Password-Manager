import secrets
import string

def generate_password(
    length=12, 
    include_uppercase=True, 
    include_lowercase=True, 
    include_numbers=True, 
    include_symbols=True
):
    """Generate a secure random password with customizable options"""
    if length < 8:
        raise ValueError("Password length should be at least 8 characters")
    
    characters = ""
    
    if include_lowercase:
        characters += string.ascii_lowercase
    if include_uppercase:
        characters += string.ascii_uppercase
    if include_numbers:
        characters += string.digits
    if include_symbols:
        characters += string.punctuation
    
    if not characters:
        raise ValueError("At least one character set must be included")
    
    # Ensure at least one character from each included set
    password = []
    
    if include_lowercase:
        password.append(secrets.choice(string.ascii_lowercase))
    if include_uppercase:
        password.append(secrets.choice(string.ascii_uppercase))
    if include_numbers:
        password.append(secrets.choice(string.digits))
    if include_symbols:
        password.append(secrets.choice(string.punctuation))
    
    # Fill the rest of the password
    remaining_length = length - len(password)
    password.extend(secrets.choice(characters) for _ in range(remaining_length))
    
    # Shuffle the password to avoid predictable patterns
    secrets.SystemRandom().shuffle(password)
    
    return ''.join(password)