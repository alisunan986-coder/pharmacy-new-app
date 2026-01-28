import { useMemo, useState } from 'react';
import { loadSales } from '../utils/storage.js';

const Sales = () => {
  const [dateFilter, setDateFilter] = useState('');
  const sales = loadSales();

  const filtered = useMemo(() => {
    if (!dateFilter) return sales;
    return sales.filter((s) => s.date === dateFilter);
  }, [sales, dateFilter]);

  const today = new Date().toISOString().slice(0, 10);

  const totalToday = sales
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);

  return (
    <main className="page">
      <h1 className="page-title">Sales</h1>

      <section className="sales-summary">
        <div className="summary-card">
          <span className="summary-label">Total sales today</span>
          <span className="summary-value">${totalToday.toFixed(2)}</span>
        </div>
        <div className="summary-filter">
          <label className="form-field">
            <span>Filter by date (optional)</span>
            <input
              type="date"
              className="input"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Medicine name</th>
              <th>Quantity sold</th>
              <th>Total price</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="4" className="table-empty">
                  No sales found.
                </td>
              </tr>
            )}
            {filtered.map((s) => (
              <tr key={s.id}>
                <td>{s.medicineName}</td>
                <td>{s.quantitySold}</td>
                <td>${Number(s.totalPrice || 0).toFixed(2)}</td>
                <td>{s.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default Sales;


