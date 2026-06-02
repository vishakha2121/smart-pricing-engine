from typing import Union, Optional

def validate_price(price: float) -> bool:
    """Validate price value"""
    if not isinstance(price, (int, float)):
        return False
    if price <= 0:
        return False
    if price > 1_000_000:  # Max $1M
        return False
    return True

def validate_elasticity(elasticity: float) -> bool:
    """Validate elasticity value"""
    if not isinstance(elasticity, (int, float)):
        return False
    # Elasticity typically between -5 and 0 (but can be positive for Giffen goods)
    if elasticity < -10 or elasticity > 5:
        return False
    return True

def validate_demand(demand: Union[int, float]) -> bool:
    """Validate demand value"""
    if not isinstance(demand, (int, float)):
        return False
    if demand < 0:
        return False
    if demand > 1_000_000:  # Max 1M units
        return False
    return True

def validate_date_range(start_date, end_date) -> bool:
    """Validate date range"""
    if not start_date or not end_date:
        return False
    return start_date <= end_date

def validate_product_id(product_id: int) -> bool:
    """Validate product ID"""
    if not isinstance(product_id, int):
        return False
    if product_id <= 0:
        return False
    return True