import { useNavigate } from 'react-router-dom';
import { loadMedicines, loadSales } from '../utils/storage.js';

const isExpired = (expiry) => {
  if (!expiry) return false;
  return new Date(expiry) < new Date();
};

const isLowStock = (qty) => Number(qty) <= 10;

const isExpiringSoon = (expiry) => {
  if (!expiry) return false;
  const today = new Date();
  const target = new Date(expiry);
  const diffDays = (target - today) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 30;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const medicines = loadMedicines();
  const sales = loadSales();

  const totalMedicines = medicines.length;
  const expiredCount = medicines.filter((m) => isExpired(m.expiry)).length;
  const lowStockCount = medicines.filter((m) => isLowStock(m.quantity)).length;

  const today = new Date().toISOString().slice(0, 10);
  const todaysSalesTotal = sales
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);

  const handleCardClick = (type) => {
    if (type === 'expired') {
      navigate('/medicines?filter=expired');
    } else if (type === 'low') {
      navigate('/medicines?filter=low');
    } else if (type === 'medicines') {
      navigate('/medicines');
    } else if (type === 'sales') {
      navigate('/sales');
    }
  };

  return (
    <main className="page">
      <h1 className="page-title">Dashboard</h1>
      <section className="card-grid">
        <button
          className="stat-card"
          onClick={() => handleCardClick('medicines')}
        >
          <span className="stat-label">Total medicines</span>
          <span className="stat-value">{totalMedicines}</span>
        </button>
        <button
          className="stat-card stat-expired"
          onClick={() => handleCardClick('expired')}
        >
          <span className="stat-label">Expired medicines</span>
          <span className="stat-value">{expiredCount}</span>
        </button>
        <button
          className="stat-card stat-low"
          onClick={() => handleCardClick('low')}
        >
          <span className="stat-label">Low-stock medicines</span>
          <span className="stat-value">{lowStockCount}</span>
        </button>
        <button
          className="stat-card stat-sales"
          onClick={() => handleCardClick('sales')}
        >
          <span className="stat-label">Today&apos;s sales total</span>
          <span className="stat-value">
            ${todaysSalesTotal.toFixed(2)}
          </span>
        </button>
      </section>
    </main>
  );
};

export default Dashboard;


