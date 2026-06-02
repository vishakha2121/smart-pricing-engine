export const validatePrice = (price) => {
  if (!price && price !== 0) return 'Price is required';
  if (isNaN(price)) return 'Price must be a number';
  if (price <= 0) return 'Price must be greater than 0';
  if (price > 1000000) return 'Price cannot exceed $1,000,000';
  return null;
};

export const validateProductId = (id) => {
  if (!id) return 'Product ID is required';
  if (isNaN(id)) return 'Product ID must be a number';
  if (id <= 0) return 'Product ID must be positive';
  return null;
};

export const validatePercentage = (value, min = -100, max = 100) => {
  if (value === undefined || value === null) return 'Value is required';
  if (isNaN(value)) return 'Must be a number';
  if (value < min) return `Value cannot be less than ${min}%`;
  if (value > max) return `Value cannot be greater than ${max}%`;
  return null;
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email is required';
  if (!re.test(email)) return 'Invalid email format';
  return null;
};

export const validateRequired = (value, fieldName) => {
  if (!value && value !== 0) return `${fieldName} is required`;
  return null;
};