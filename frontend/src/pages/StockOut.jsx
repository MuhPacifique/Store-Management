import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const ITEMS = ['Steel bars','Wheelbarrows','Ceramic tiles','Cement','Painting brush','Color Paint','Masonry nails','Iron sheets'];
const EMPTY = { ItemName: '', QuantityOut: '', StockOutDate: '' };

export default function StockOut() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => api.get(`/stockout?search=${search}`).then(r => setRecords(r.data));
  useEffect(() => { load(); }, [search]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit = rec => {
    setEditing(rec.StockOutID);
    setForm({ ItemName: rec.ItemName, QuantityOut: rec.QuantityOut, StockOutDate: rec.StockOutDate?.slice(0, 10) });
    setError(''); setModal(true);
  };

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault(); setError('');
    try {
      if (editing) await api.put(`/stockout/${editing}`, form);
      else await api.post('/stockout', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving record'); }
  };

  const remove = async id => {
    if (!confirm('Delete this stock-out record?')) return;
    await api.delete(`/stockout/${id}`); load();
  };

  return (
    <Layout title="Stock Out" subtitle="Manage items issued from inventory">
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Stock Out Records</div>
            <div className="panel-sub">{records.length} record{records.length !== 1 ? 's' : ''} found</div>
          </div>
          <div className="panel-actions">
            <div className="search-box">
              <span>🔍</span>
              <input className="search-input" placeholder="Search item..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>＋ Issue Stock Out</button>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item Name</th>
                <th>Qty Out</th>
                <th>Total Qty Out</th>
                <th>Date</th>
                <th>Recorded By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.StockOutID}>
                  <td className="td-muted">{i + 1}</td>
                  <td className="td-bold">{r.ItemName}</td>
                  <td>{r.QuantityOut}</td>
                  <td className="td-bold">{r.TotalQuantityOut}</td>
                  <td className="td-muted">{r.StockOutDate?.slice(0, 10)}</td>
                  <td>
                    <span className="badge badge-info">{r.User_Name}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(r.StockOutID)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr className="empty-row">
                  <td colSpan="7">
                    <span className="empty-icon">📤</span>
                    No stock-out records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editing ? '✏️ Edit Stock Out' : '📤 Issue Stock Out'}</h2>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Item Name</label>
                  <select name="ItemName" value={form.ItemName} onChange={handle} required>
                    <option value="">— Select item —</option>
                    {ITEMS.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity Out</label>
                  <input type="number" name="QuantityOut" value={form.QuantityOut} onChange={handle} min="1" placeholder="Enter quantity" required />
                </div>
                <div className="form-group">
                  <label>Stock Out Date</label>
                  <input type="date" name="StockOutDate" value={form.StockOutDate} onChange={handle} required />
                </div>
                {error && <p className="error-msg">⚠️ {error}</p>}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">💾 Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
