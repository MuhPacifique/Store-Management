import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const statusCls   = q => q <= 0 ? 'bg-red-100 text-red-700' : q < 10 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
const statusLabel = q => q <= 0 ? 'Out of Stock' : q < 10 ? 'Low Stock' : 'In Stock';

export default function Report() {
  const [data, setData]       = useState([]);
  const [date, setDate]       = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api.get(`/report${date ? `?date=${date}` : ''}`).then(r => setData(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const totalIn     = data.reduce((a, b) => a + b.TotalQuantityIn, 0);
  const totalOut    = data.reduce((a, b) => a + b.TotalQuantityOut, 0);
  const totalRemain = data.reduce((a, b) => a + b.RemainingQuantity, 0);
  const inStock     = data.filter(r => r.RemainingQuantity >= 10).length;
  const lowStock    = data.filter(r => r.RemainingQuantity > 0 && r.RemainingQuantity < 10).length;
  const outOfStock  = data.filter(r => r.RemainingQuantity <= 0).length;

  return (
    <Layout title="Stock Report" subtitle="Daily stock status — received, issued and remaining">

      {/* Mini cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label:'In Stock',     value: inStock,    color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-100', icon:'✅' },
          { label:'Low Stock',    value: lowStock,   color:'text-amber-600',   bg:'bg-amber-50 border-amber-100',     icon:'⚠️' },
          { label:'Out of Stock', value: outOfStock, color:'text-red-600',     bg:'bg-red-50 border-red-100',         icon:'❌' },
        ].map(({ label, value, color, bg, icon }) => (
          <div key={label} className={`${bg} rounded-2xl px-5 py-4 border flex items-center gap-4`}>
            <span className="text-3xl">{icon}</span>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
              <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table panel */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

        {/* Filter bar */}
        <div className="flex flex-wrap items-end gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Filter by Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 transition" />
          </div>
          <button onClick={load} disabled={loading}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-60">
            {loading ? '⏳ Loading…' : '📊 Generate'}
          </button>
          {date && (
            <button onClick={() => { setDate(''); setTimeout(load, 0); }}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition">
              ✕ Clear
            </button>
          )}
          <button onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-teal-600 bg-teal-50 border border-teal-200 hover:bg-teal-100 transition ml-auto">
            🖨️ Print
          </button>
        </div>

        {/* Info bar */}
        <div className="px-6 py-2.5 text-xs font-medium text-teal-700 bg-teal-50 border-b border-teal-100 flex items-center gap-2">
          ℹ️ {date ? `Transactions on ${date}` : 'All-time cumulative stock summary'}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#','Item Name','Total Received','Total Issued','Remaining','Status'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-teal-50/30 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{i+1}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{row.ItemName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.TotalQuantityIn}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.TotalQuantityOut}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{row.RemainingQuantity}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusCls(row.RemainingQuantity)}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {statusLabel(row.RemainingQuantity)}
                    </span>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                  <p className="text-4xl mb-2 opacity-30">📋</p>No data for this period
                </td></tr>
              )}
            </tbody>
            {data.length > 0 && (
              <tfoot>
                <tr className="bg-teal-50 border-t-2 border-teal-100">
                  <td colSpan="2" className="px-5 py-3.5 text-xs font-bold text-teal-700 uppercase tracking-wider">Grand Total</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{totalIn}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{totalOut}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800">{totalRemain}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </Layout>
  );
}
