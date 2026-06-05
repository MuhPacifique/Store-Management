import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const ITEMS = ['Steel bars','Wheelbarrows','Ceramic tiles','Cement','Painting brush','Color Paint','Masonry nails','Iron sheets'];
const EMPTY = { ItemName: '', Description: '', QuantityIn: '', SupplierName: '', StockInDate: '' };

const inp = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition';
const lbl = 'block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function StockIn() {
  const [records, setRecords] = useState([]);
  const [search, setSearch]   = useState('');
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [error, setError]     = useState('');

  const load = () => api.get(`/stockin?search=${search}`).then(r => setRecords(r.data));
  useEffect(() => { load(); }, [search]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit   = rec => {
    setEditing(rec.StockInID);
    setForm({ ItemName: rec.ItemName, Description: rec.Description || '', QuantityIn: rec.QuantityIn, SupplierName: rec.SupplierName, StockInDate: rec.StockInDate?.slice(0,10) });
    setError(''); setModal(true);
  };
  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError('');
    try {
      editing ? await api.put(`/stockin/${editing}`, form) : await api.post('/stockin', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.message || 'Error saving'); }
  };
  const remove = async id => { if (!confirm('Delete this record?')) return; await api.delete(`/stockin/${id}`); load(); };

  return (
    <Layout title="Stock In" subtitle="Manage items received into inventory">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-100">
          <div>
            <p className="font-bold text-slate-800">Stock In Records</p>
            <p className="text-xs text-slate-400 mt-0.5">{records.length} record{records.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-400/20 transition">
              <span className="text-slate-400">🔍</span>
              <input className="bg-transparent outline-none text-sm text-slate-700 placeholder-slate-400 w-44"
                placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button onClick={openCreate}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 shadow-md shadow-teal-100 hover:-translate-y-0.5 transition-all">
              + Add Stock In
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#','Item','Description','Qty In','Total Qty','Supplier','Date','By','Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={r.StockInID} className="border-b border-slate-50 hover:bg-teal-50/30 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{i+1}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{r.ItemName}</td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{r.Description || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-600">{r.QuantityIn}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{r.TotalQuantityIn}</td>
                  <td className="px-5 py-3.5 text-slate-600">{r.SupplierName}</td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{r.StockInDate?.slice(0,10)}</td>
                  <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-700">{r.User_Name}</span></td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(r)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-amber-400 hover:bg-amber-500 hover:-translate-y-0.5 transition-all shadow-sm">Edit</button>
                      <button onClick={() => remove(r.StockInID)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-red-400 hover:bg-red-500 hover:-translate-y-0.5 transition-all shadow-sm">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan="9" className="text-center py-16 text-slate-400">
                  <p className="text-4xl mb-2 opacity-30">📦</p>No records found
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-teal-50 to-cyan-50">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center text-base">📦</span>
                <h3 className="font-bold text-slate-800">{editing ? 'Edit Stock In' : 'Add Stock In'}</h3>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-500 transition text-sm font-bold">✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="px-6 py-5 space-y-4">
                <div><label className={lbl}>Item Name</label>
                  <select name="ItemName" value={form.ItemName} onChange={handle} required className={inp}>
                    <option value="">— Select item —</option>
                    {ITEMS.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Description</label>
                  <input name="Description" value={form.Description} onChange={handle} placeholder="Optional" className={inp} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lbl}>Quantity In</label>
                    <input type="number" name="QuantityIn" value={form.QuantityIn} onChange={handle} min="1" placeholder="0" required className={inp} />
                  </div>
                  <div><label className={lbl}>Date</label>
                    <input type="date" name="StockInDate" value={form.StockInDate} onChange={handle} required className={inp} />
                  </div>
                </div>
                <div><label className={lbl}>Supplier Name</label>
                  <input name="SupplierName" value={form.SupplierName} onChange={handle} placeholder="Supplier" required className={inp} />
                </div>
                {error && <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">⚠️ {error}</div>}
              </div>
              <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50">
                <button type="button" onClick={() => setModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition">Cancel</button>
                <button type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 shadow-md hover:-translate-y-0.5 transition-all">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
