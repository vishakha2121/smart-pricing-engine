// Remove web-vitals dependency - create simple version
const reportWebVitals = (onPerfEntry) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    // Simple performance reporting without external dependency
    setTimeout(() => {
      onPerfEntry({
        name: 'TTFB',
        value: performance.timing.responseStart - performance.timing.requestStart,
        rating: 'good',
        delta: 0,
        entries: [],
        id: 'performance',
        navigationType: 'navigate',
      });
    }, 0);
  }
};

export default reportWebVitals;