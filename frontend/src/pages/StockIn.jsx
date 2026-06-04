import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const ITEMS = ['Steel bars','Wheelbarrows','Ceramic tiles','Cement','Painting brush','Color Paint','Masonry nails','Iron sheets'];
const EMPTY = { ItemName: '', Description: '', QuantityIn: '', SupplierName: '', StockInDate: '' };

export default function StockIn() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => api.get(`/stockin?search=${search}`).then(r => setRecords(r.data));
  useEffect(() => { load(); }, [search]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit = rec => {
    setEditing(rec.StockInID);
    setForm({ ItemName: rec.ItemName, Description: rec.Description || '', QuantityIn: rec.QuantityIn, SupplierName: rec.SupplierName, StockInDate: rec.StockInDate?.slice(0, 10) });
    setError(''); setModal(true);
  };

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault(); setError('');
    try {
      if (editing) await api.put(`/stockin/${editing}`, form);
      else await api.post('/stockin', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving record'); }
  };

  const remove = async id => {
    if (!confirm('Delete this stock-in record?')) return;
    await api.delete(`/stockin/${id}`); load();
  };

  return (
    <Layout title="Stock In" subtitle="Manage items received into inventory">
      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Stock In Records</div>
            <div className="panel-sub">{records.length} record{records.length !== 1 ? 's' : ''} found</div>
          </div>
          <div className="panel-actions">
            <div className="search-box">
              <span>🔍</span>
              <input className="search-input" placeholder="Search item or supplier..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>＋ Add Stock In</button>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item Name</th>
                <th>Description</th>
                <th>Qty In</th>
                <th>Total Qty In</th>
                <th>Supplier</th>
                <th>Date</th>
                <th>Recorded By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.StockInID}>
                  <td className="td-muted">{i + 1}</td>
                  <td className="td-bold">{r.ItemName}</td>
                  <td className="td-muted">{r.Description || '—'}</td>
                  <td>{r.QuantityIn}</td>
                  <td className="td-bold">{r.TotalQuantityIn}</td>
                  <td>{r.SupplierName}</td>
                  <td className="td-muted">{r.StockInDate?.slice(0, 10)}</td>
                  <td>
                    <span className="badge badge-info">{r.User_Name}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(r.StockInID)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr className="empty-row">
                  <td colSpan="9">
                    <span className="empty-icon">📦</span>
                    No stock-in records found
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
              <h2>{editing ? '✏️ Edit Stock In' : '📦 Add Stock In'}</h2>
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
                  <label>Description</label>
                  <input name="Description" value={form.Description} onChange={handle} placeholder="Optional description" />
                </div>
                <div className="form-group">
                  <label>Quantity In</label>
                  <input type="number" name="QuantityIn" value={form.QuantityIn} onChange={handle} min="1" placeholder="Enter quantity" required />
                </div>
                <div className="form-group">
                  <label>Supplier Name</label>
                  <input name="SupplierName" value={form.SupplierName} onChange={handle} placeholder="Enter supplier name" required />
                </div>
                <div className="form-group">
                  <label>Stock In Date</label>
                  <input type="date" name="StockInDate" value={form.StockInDate} onChange={handle} required />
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
