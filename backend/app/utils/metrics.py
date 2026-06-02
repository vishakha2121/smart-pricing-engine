import numpy as np
from typing import List, Dict

def calculate_mape(actual: List[float], predicted: List[float]) -> float:
    """Calculate Mean Absolute Percentage Error"""
    if len(actual) != len(predicted) or len(actual) == 0:
        return float('inf')
    
    actual = np.array(actual)
    predicted = np.array(predicted)
    
    # Avoid division by zero
    actual = np.where(actual == 0, 0.001, actual)
    
    mape = np.mean(np.abs((actual - predicted) / actual)) * 100
    return mape

def calculate_rmse(actual: List[float], predicted: List[float]) -> float:
    """Calculate Root Mean Square Error"""
    if len(actual) != len(predicted) or len(actual) == 0:
        return float('inf')
    
    actual = np.array(actual)
    predicted = np.array(predicted)
    
    rmse = np.sqrt(np.mean((actual - predicted) ** 2))
    return rmse

def calculate_r2(actual: List[float], predicted: List[float]) -> float:
    """Calculate R-squared score"""
    if len(actual) != len(predicted) or len(actual) == 0:
        return 0
    
    actual = np.array(actual)
    predicted = np.array(predicted)
    
    ss_res = np.sum((actual - predicted) ** 2)
    ss_tot = np.sum((actual - np.mean(actual)) ** 2)
    
    if ss_tot == 0:
        return 0
    
    r2 = 1 - (ss_res / ss_tot)
    return r2

def calculate_confidence_interval(data: List[float], confidence: float = 0.95) -> tuple:
    """Calculate confidence interval for data"""
    if len(data) < 2:
        return (0, 0)
    
    mean = np.mean(data)
    std_err = np.std(data) / np.sqrt(len(data))
    
    # Z-score for confidence level
    from scipy import stats
    z_score = stats.norm.ppf((1 + confidence) / 2)
    
    margin = z_score * std_err
    return (mean - margin, mean + margin)

def calculate_revenue_impact(current_revenue: float, new_revenue: float) -> Dict:
    """Calculate revenue impact metrics"""
    absolute_impact = new_revenue - current_revenue
    percentage_impact = (absolute_impact / current_revenue) * 100 if current_revenue != 0 else 0
    
    return {
        "absolute": absolute_impact,
        "percentage": percentage_impact,
        "direction": "increase" if absolute_impact > 0 else "decrease" if absolute_impact < 0 else "neutral"
    }