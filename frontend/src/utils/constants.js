export const API_ENDPOINTS = {
  PRICING: {
    ELASTICITY: '/pricing/elasticity',
    OPTIMIZE_RL: '/pricing/optimize/rl',
    SIMULATE: '/pricing/simulate',
    RECOMMENDATIONS: '/pricing/recommendations',
    TRAIN_RL: '/pricing/train-rl',
  },
  DEMAND: {
    FORECAST: '/demand/forecast',
    PATTERNS: '/demand/patterns',
    INSIGHTS: '/demand/insights',
    HISTORY: '/demand/history',
  },
  COMPETITORS: {
    ANALYSIS: '/competitors/analysis',
    PRICE_WAR: '/competitors/price-war',
    STRATEGY: '/competitors/strategy',
  },
  SIMULATION: {
    SIMULATE: '/simulation/simulate',
    COMPREHENSIVE: '/simulation/comprehensive',
    WHAT_IF: '/simulation/what-if',
    SCENARIOS: '/simulation/scenarios',
  },
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
    REVENUE_TREND: '/dashboard/revenue-trend',
    TOP_PRODUCTS: '/dashboard/top-products',
    ALERTS: '/dashboard/alerts',
    METRICS: '/dashboard/performance-metrics',
  },
};

export const PRODUCT_CATEGORIES = [
  'Airlines',
  'Hotels',
  'E-commerce',
  'Retail',
  'SaaS',
  'Manufacturing',
];

export const PRICE_STRATEGIES = [
  { value: 'competitive', label: 'Competitive Pricing' },
  { value: 'premium', label: 'Premium Pricing' },
  { value: 'discount', label: 'Discount Pricing' },
  { value: 'dynamic', label: 'Dynamic RL Pricing' },
  { value: 'penetration', label: 'Penetration Pricing' },
];

export const ELASTICITY_INTERPRETATION = {
  HIGHLY_ELASTIC: { min: -Infinity, max: -1.5, label: 'Highly Elastic', color: '#ef4444' },
  ELASTIC: { min: -1.5, max: -1, label: 'Elastic', color: '#f59e0b' },
  UNITARY: { min: -1, max: -0.5, label: 'Unitary', color: '#3b82f6' },
  INELASTIC: { min: -0.5, max: 0, label: 'Inelastic', color: '#10b981' },
};

export const CHART_COLORS = {
  primary: '#3b82f6',
  secondary: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  pink: '#ec4899',
  indigo: '#6366f1',
};

export const SIMULATION_DEFAULTS = {
  DURATION_DAYS: 30,
  CONFIDENCE_LEVEL: 0.95,
  MONTE_CARLO_ITERATIONS: 1000,
};

export const MESSAGES = {
  LOADING: 'Loading...',
  ERROR: 'Something went wrong. Please try again.',
  SUCCESS: 'Operation completed successfully!',
  NO_DATA: 'No data available',
};