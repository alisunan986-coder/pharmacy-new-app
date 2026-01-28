import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { loadMedicines, saveMedicines, loadSales, saveSales } from '../utils/storage.js';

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

const emptyMedicine = {
  id: null,
  name: '',
  category: '',
  batch: '',
  expiry: '',
  quantity: '',
  price: '',
};

const Medicines = () => {
  const location = useLocation();
  const [medicines, setMedicines] = useState(() => loadMedicines());
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyMedicine);
  const [sellItem, setSellItem] = useState(null);
  const [sellQty, setSellQty] = useState('');

  useEffect(() => {
    saveMedicines(medicines);
  }, [medicines]);

  const queryFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('filter');
  }, [location.search]);

  const filtered = medicines.filter((m) => {
    const term = search.toLowerCase();
    const basicMatch =
      !term ||
      m.name.toLowerCase().includes(term) ||
      m.category.toLowerCase().includes(term);

    if (!basicMatch) return false;

    if (queryFilter === 'expired') return isExpired(m.expiry);
    if (queryFilter === 'low') return isLowStock(m.quantity);
    return true;
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.category) return;

    if (editItem) {
      setMedicines((prev) =>
        prev.map((m) => (m.id === editItem.id ? { ...form, id: editItem.id } : m)),
      );
    } else {
      const id = Date.now().toString();
      setMedicines((prev) => [...prev, { ...form, id }]);
    }

    setForm(emptyMedicine);
    setEditItem(null);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm(item);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const openSellModal = (item) => {
    setSellItem(item);
    setSellQty('');
  };

  const closeSellModal = () => {
    setSellItem(null);
    setSellQty('');
  };

  const confirmSell = () => {
    const qty = Number(sellQty);
    if (!sellItem || qty <= 0 || qty > Number(sellItem.quantity)) return;

    const totalPrice = qty * Number(sellItem.price || 0);
    const updated = medicines.map((m) =>
      m.id === sellItem.id ? { ...m, quantity: Number(m.quantity) - qty } : m,
    );
    setMedicines(updated);

    const existingSales = loadSales();
    const newSale = {
      id: Date.now().toString(),
      medicineName: sellItem.name,
      quantitySold: qty,
      totalPrice,
      date: new Date().toISOString().slice(0, 10),
    };
    saveSales([...existingSales, newSale]);

    closeSellModal();
  };

  const rowClass = (m) => {
    if (isExpired(m.expiry)) return 'row-expired';
    if (isLowStock(m.quantity)) return 'row-low';
    if (isExpiringSoon(m.expiry)) return 'row-soon';
    return '';
  };

  return (
    <main className="page">
      <h1 className="page-title">Medicines</h1>

      <section className="toolbar">
        <input
          type="text"
          placeholder="Search by name or category..."
          className="input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <section className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Batch</th>
              <th>Expiry</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="7" className="table-empty">
                  No medicines found.
                </td>
              </tr>
            )}
            {filtered.map((m) => (
              <tr key={m.id} className={rowClass(m)}>
                <td>{m.name}</td>
                <td>{m.category}</td>
                <td>{m.batch}</td>
                <td>{m.expiry}</td>
                <td>{m.quantity}</td>
                <td>${Number(m.price || 0).toFixed(2)}</td>
                <td>
                  <div className="table-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEdit(m)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(m.id)}
                    >
                      Delete
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => openSellModal(m)}
                    >
                      Sell
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="form-card">
        <h2>{editItem ? 'Edit medicine' : 'Add new medicine'}</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Name</span>
            <input
              name="name"
              className="input"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>
          <label className="form-field">
            <span>Category</span>
            <input
              name="category"
              className="input"
              value={form.category}
              onChange={handleChange}
              required
            />
          </label>
          <label className="form-field">
            <span>Batch</span>
            <input
              name="batch"
              className="input"
              value={form.batch}
              onChange={handleChange}
            />
          </label>
          <label className="form-field">
            <span>Expiry</span>
            <input
              type="date"
              name="expiry"
              className="input"
              value={form.expiry}
              onChange={handleChange}
            />
          </label>
          <label className="form-field">
            <span>Quantity</span>
            <input
              type="number"
              name="quantity"
              className="input"
              min="0"
              value={form.quantity}
              onChange={handleChange}
            />
          </label>
          <label className="form-field">
            <span>Price</span>
            <input
              type="number"
              step="0.01"
              name="price"
              className="input"
              min="0"
              value={form.price}
              onChange={handleChange}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editItem ? 'Save changes' : 'Add medicine'}
            </button>
            {editItem && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditItem(null);
                  setForm(emptyMedicine);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {sellItem && (
        <div className="modal-backdrop" onClick={closeSellModal}>
          <div
            className="modal"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <h2>Sell {sellItem.name}</h2>
            <p className="modal-text">
              Available stock: <strong>{sellItem.quantity}</strong>
            </p>
            <label className="form-field">
              <span>Quantity to sell</span>
              <input
                type="number"
                className="input"
                min="1"
                max={sellItem.quantity}
                value={sellQty}
                onChange={(e) => setSellQty(e.target.value)}
              />
            </label>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={confirmSell}>
                Confirm sale
              </button>
              <button className="btn btn-ghost" onClick={closeSellModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Medicines;


