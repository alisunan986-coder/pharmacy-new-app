const MEDICINES_KEY = 'pharmacy-medicines';
const SALES_KEY = 'pharmacy-sales';

export const loadMedicines = () => {
  try {
    const raw = window.localStorage.getItem(MEDICINES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveMedicines = (items) => {
  window.localStorage.setItem(MEDICINES_KEY, JSON.stringify(items));
};

export const loadSales = () => {
  try {
    const raw = window.localStorage.getItem(SALES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveSales = (items) => {
  window.localStorage.setItem(SALES_KEY, JSON.stringify(items));
};


