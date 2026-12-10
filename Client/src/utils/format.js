export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
};

export const resolveImageUrl = (url) => {
  if (!url) return '/property-fallback.svg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    return url;
  }
  return '/property-fallback.svg';
};

/**
 * Innovation #1: Smart Property Match Score (0-100%)
 * Computes personalized tenant fit based on budget, preferred furnishing, bedrooms, and amenities.
 */
export const computeMatchScore = (property, prefs) => {
  if (!prefs) return null;
  let score = 0;
  let totalWeight = 0;

  if (prefs.budget > 0 && property.adType !== 'Sale') {
    totalWeight += 40;
    if (property.rentAmount <= prefs.budget) {
      score += 40;
    } else {
      const overRatio = (property.rentAmount - prefs.budget) / prefs.budget;
      score += Math.max(0, Math.round(40 * (1 - overRatio * 1.5)));
    }
  }

  if (prefs.furnishing && prefs.furnishing !== 'All') {
    totalWeight += 20;
    if (property.furnishing === prefs.furnishing) score += 20;
    else if (property.furnishing === 'Semi-Furnished') score += 10;
  }

  if (prefs.bedrooms > 0) {
    totalWeight += 15;
    if (property.bedrooms >= prefs.bedrooms) score += 15;
    else score += 5;
  }

  if (prefs.amenities?.length > 0) {
    totalWeight += 25;
    const matched = prefs.amenities.filter((a) => (property.amenities || []).includes(a)).length;
    score += Math.round((matched / prefs.amenities.length) * 25);
  }

  if (totalWeight === 0) return null;
  return Math.min(100, Math.max(25, Math.round((score / totalWeight) * 100)));
};

export const exportToCsv = (filename, rows) => {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return /[",\n]/.test(str) ? `"${str}"` : str;
  };
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
