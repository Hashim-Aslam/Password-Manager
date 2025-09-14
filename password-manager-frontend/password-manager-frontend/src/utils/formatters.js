// Date formatter
export const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Status badge colorizer
export const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case 'open':
      return 'success';
    case 'closed':
      return 'error';
    case 'filtered':
      return 'warning';
    default:
      return 'default';
  }
};

// Vulnerability severity colorizer
export const getSeverityColor = (severity) => {
  switch (severity.toLowerCase()) {
    case 'critical':
      return '#d32f2f'; // Red
    case 'high':
      return '#f44336'; // Lighter red
    case 'medium':
      return '#ff9800'; // Orange
    case 'low':
      return '#ffeb3b'; // Yellow
    default:
      return '#757575'; // Grey
  }
};

// Truncate text
export const truncateText = (text, maxLength = 30) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
};
