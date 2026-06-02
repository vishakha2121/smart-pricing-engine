from fastapi import Header, HTTPException
from app.config import settings

async def verify_api_key(x_api_key: str = Header(None)):
    """Verify API key for protected endpoints"""
    if settings.DEBUG:
        return True  # Skip auth in debug mode
    
    if not x_api_key or x_api_key != settings.SECRET_KEY:
        raise HTTPException(status_code=403, detail="Invalid API Key")
    return True

async def get_user_id(authorization: str = Header(None)):
    """Extract user ID from token (simplified for practice)"""
    if settings.DEBUG:
        return 1  # Default user ID in debug mode
    
    # In production, implement proper JWT validation
    return 1