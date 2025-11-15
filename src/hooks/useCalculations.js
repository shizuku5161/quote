import { useState, useEffect, useCallback } from 'react';
import { calculator } from '../utils/calculations';

export function useCalculations() {
  const [minSqft, setMinSqft] = useState(15);

  // Update calculator when minSqft changes
  useEffect(() => {
    calculator.setMinSqft(minSqft);
  }, [minSqft]);

  const calculateProductTotals = useCallback((product) => {
    const { width, height, qty, add6Inch, rate, addons = [] } = product;

    // Calculate square feet
    const sqft = calculator.calculateSqft(width, height, add6Inch, qty);

    // Calculate amount
    const amount = calculator.calculateProductAmount(sqft, rate, addons);

    return { sqft, amount };
  }, []);

  const calculateQuotationTotals = useCallback((items) => {
    return calculator.calculateTotals(items);
  }, []);

  const generateUPILink = useCallback((upiId, amount, note) => {
    return calculator.generateUPILink(upiId, amount, note);
  }, []);

  const convertUnits = useCallback((value, fromUnit, toUnit) => {
    const inMeters = calculator.convertToMeters(value, fromUnit);
    return calculator.convertFromMeters(inMeters, toUnit);
  }, []);

  return {
    minSqft,
    setMinSqft,
    calculateProductTotals,
    calculateQuotationTotals,
    generateUPILink,
    convertUnits,
    calculator
  };
}
