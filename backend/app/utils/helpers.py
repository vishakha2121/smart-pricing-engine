import numpy as np
from typing import List, Dict
import json
from datetime import datetime

def calculate_cagr(start_value: float, end_value: float, periods: int) -> float:
    """Calculate Compound Annual Growth Rate"""
    if start_value <= 0:
        return 0
    return (end_value / start_value) ** (1 / periods) - 1

def moving_average(data: List[float], window: int = 7) -> List[float]:
    """Calculate moving average of data"""
    if len(data) < window:
        return data
    
    result = []
    for i in range(len(data) - window + 1):
        avg = np.mean(data[i:i+window])
        result.append(avg)
    
    return result

def detect_outliers(data: List[float], threshold: float = 2) -> List[int]:
    """Detect outlier indices using z-score"""
    if len(data) < 4:
        return []
    
    z_scores = np.abs((data - np.mean(data)) / np.std(data))
    return [i for i, z in enumerate(z_scores) if z > threshold]

def format_currency(amount: float) -> str:
    """Format amount as currency"""
    return f"${amount:,.2f}"

def format_percentage(value: float, decimals: int = 1) -> str:
    """Format value as percentage"""
    return f"{value:.{decimals}f}%"

def serialize_datetime(obj):
    """Custom JSON serializer for datetime objects"""
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")

def load_json_file(filepath: str) -> Dict:
    """Load JSON file safely"""
    try:
        with open(filepath, 'r') as f:
            return json.load(f)
    except:
        return {}

def save_json_file(filepath: str, data: Dict):
    """Save data to JSON file"""
    with open(filepath, 'w') as f:
        json.dump(data, f, default=serialize_datetime, indent=2)