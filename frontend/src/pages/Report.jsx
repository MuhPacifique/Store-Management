import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const statusCls = qty =>
  qty <= 0   ? 'bg-red-100 text-red-700'
  : qty < 10 ? 'bg-amber-100 text-amber-700'
  : 'bg-emerald-100 text-emerald-700';

const statusLabel = qty =>
  qty <= 0 ? 'Out of Stock' : qty < 10 ? 'Low Stock' : 'In Stock';

export default function Report() {
  const [data, setData] = useState([]);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    api.get(`/report${date ? `?date=${date}` : ''}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const totalIn     = data.reduce((a, b) => a + b.TotalQuantityIn, 0);
  const totalOut    = data.reduce((a, b) => a + b.TotalQuantityOut, 0);
  const totalRemain = data.reduce((a, b) => a + b.RemainingQuantity, 0);
  const inStock     = data.filter(r => r.RemainingQuantity >= 10).length;
  const lowStock    = data.filter(r => r.RemainingQuantity > 0 && r.RemainingQuantity < 10).length;
  const outOfStock  = data.filter(r => r.RemainingQuantity <= 0).length;

  return (
    <Layout title="Stock Report" subtitle="Daily stock status — items received, issued and remaining">

      {/* Mini stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'In Stock',     value: inStock,    icon: '✅', color: 'from-emerald-500 to-teal-500',  bg: 'bg-emerald-50',  text: 'text-emerald-700' },
          { label: 'Low Stock',    value: lowStock,   icon: '⚠️', color: 'from-amber-500 to-orange-400',  bg: 'bg-amber-50',    text: 'text-amber-700'   },
          { label: 'Out of Stock', value: outOfStock, icon: '❌', color: 'from-red-500 to-rose-500',       bg: 'bg-red-50',      text: 'text-red-700'     },
        ].map(({ label, value, icon, color, bg, text }) => (
          <div key={label} className={`${bg} rounded-2xl p-5 border border-slate-200 relative overflow-hidden`}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${color} rounded-t-2xl`} />
            <div className="flex items-center gap-3">
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
                <p className={`text-2xl font-extrabold tracking-tight ${text}`}>{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Controls */}
        <div className="flex items-end flex-wrap gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Filter by Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition" />
          </div>
          <button onClick={load} disabled={loading}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
            {loading ? '⏳ Loading…' : '📊 Generate'}
          </button>
          {date && (
            <button onClick={() => { setDate(''); setTimeout(load, 0); }}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition">
              ✕ Clear
            </button>
          )}
          <button onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold text-indigo-600 bg-white border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 transition">
            🖨️ Print
          </button>
        </div>

        {/* Info bar */}
        <div className="px-6 py-2.5 text-xs font-medium text-indigo-700 bg-indigo-50 border-b border-indigo-100 flex items-center gap-2">
          ℹ️ {date ? `Showing transactions on ${date}` : 'Showing all-time cumulative stock summary'}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['#','Item Name','Total Qty Received','Total Qty Issued','Remaining Qty','Status'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.map((row, i) => (
                <tr key={i} className="hover:bg-indigo-50/40 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 text-xs font-medium">{i + 1}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{row.ItemName}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.TotalQuantityIn}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.TotalQuantityOut}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{row.RemainingQuantity}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${statusCls(row.RemainingQuantity)}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                      {statusLabel(row.RemainingQuantity)}
                    </span>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                  <div className="text-4xl mb-3 opacity-30">📋</div>No data for the selected period
                </td></tr>
              )}
            </tbody>
            {data.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t-2 border-slate-200">
                  <td colSpan="2" className="px-5 py-3.5 font-bold text-slate-700 text-xs uppercase tracking-wider">Grand Total</td>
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
