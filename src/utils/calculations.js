// Calculation Utilities for Quotations
class CalculationEngine {
  constructor() {
    this.minSqft = 15; // Default minimum square feet
  }

  setMinSqft(value) {
    this.minSqft = parseFloat(value) || 15;
  }

  calculateSqft(width, height, add6Inch = false, quantity = 1) {
    // Convert all measurements to meters first
    let actualHeight = parseFloat(height) || 0;
    const actualWidth = parseFloat(width) || 0;
    const qty = parseFloat(quantity) || 1;

    if (add6Inch) {
      // Add 6 inches (0.1524 meters) to height
      actualHeight += 0.1524;
    }

    // Calculate area in square meters
    const areaSqm = actualWidth * actualHeight;

    // Convert to square feet (1 sqm = 10.7639 sqft)
    let sqft = areaSqm * 10.7639 * qty;

    // Apply minimum square feet
    if (sqft < this.minSqft) {
      sqft = this.minSqft * qty;
    }

    return Math.round(sqft * 100) / 100; // Round to 2 decimal places
  }

  calculateProductAmount(sqft, rate, addons = []) {
    const baseAmount = sqft * parseFloat(rate || 0);
    const addonTotal = addons.reduce((sum, addon) => sum + parseFloat(addon.price || 0), 0);
    return baseAmount + addonTotal;
  }

  calculateGSTBreakdown(items, gstRates = [5, 12, 18, 28]) {
    const gstMap = new Map();

    items.forEach(item => {
      // For now, using a simple GST rate based on product type
      // This can be enhanced based on product categories
      const gstRate = this.determineGSTRate(item.particulars) || 18;
      const amount = parseFloat(item.amount || 0);
      const taxableValue = amount / (1 + (gstRate / 100));
      const gstAmount = amount - taxableValue;

      if (gstMap.has(gstRate)) {
        const existing = gstMap.get(gstRate);
        gstMap.set(gstRate, {
          taxableValue: existing.taxableValue + taxableValue,
          gstAmount: existing.gstAmount + gstAmount
        });
      } else {
        gstMap.set(gstRate, {
          taxableValue,
          gstAmount
        });
      }
    });

    return Array.from(gstMap.entries()).map(([rate, values]) => ({
      rate: `${rate}%`,
      taxableValue: Math.round(values.taxableValue * 100) / 100,
      gstAmount: Math.round(values.gstAmount * 100) / 100
    }));
  }

  determineGSTRate(productName) {
    if (!productName) return 18;

    const lowerName = productName.toLowerCase();

    // Simple GST rate determination based on product type
    if (lowerName.includes('fabric') || lowerName.includes('curtain')) {
      return 5;
    } else if (lowerName.includes('motor') || lowerName.includes('remote')) {
      return 18;
    } else if (lowerName.includes('premium') || lowerName.includes('designer')) {
      return 12;
    }

    return 18; // Default GST rate
  }

  calculateTotals(items) {
    const subtotal = items.reduce((sum, item) => {
      const amount = parseFloat(item.amount || 0);
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    const gstBreakdown = this.calculateGSTBreakdown(items);
    const totalGST = gstBreakdown.reduce((sum, item) => sum + item.gstAmount, 0);
    const grandTotal = subtotal;
    const roundedTotal = Math.round(grandTotal);

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      gstBreakdown,
      totalGST: Math.round(totalGST * 100) / 100,
      grandTotal: Math.round(grandTotal * 100) / 100,
      roundedTotal,
      roundOff: Math.round((roundedTotal - grandTotal) * 100) / 100
    };
  }

  generateUPILink(upiId, amount, note = 'Payment for Decor Drapes Instyle') {
    const encodedNote = encodeURIComponent(note);
    return `upi://pay?pa=${upiId}&am=${amount}&tn=${encodedNote}&cu=INR`;
  }

  // Unit conversion helpers
  convertToMeters(value, fromUnit) {
    const conversions = {
      'mm': 0.001,
      'cm': 0.01,
      'm': 1,
      'inch': 0.0254,
      'ft': 0.3048
    };

    return value * (conversions[fromUnit] || 1);
  }

  convertFromMeters(value, toUnit) {
    const conversions = {
      'mm': 1000,
      'cm': 100,
      'm': 1,
      'inch': 39.3701,
      'ft': 3.28084
    };

    return value * (conversions[toUnit] || 1);
  }
}

// Create and export a singleton instance
export const calculator = new CalculationEngine();
