import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

const statusCls   = q => q <= 0 ? 'bg-red-100 text-red-700' : q < 10 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
const statusLabel = q => q <= 0 ? 'Out of Stock' : q < 10 ? 'Low Stock' : 'In Stock';

export default function Dashboard() {
  const [summary, setSummary] = useState([]);

  useEffect(() => { api.get('/report').then(r => setSummary(r.data)).catch(() => {}); }, []);

  const totalIn        = summary.reduce((a, b) => a + b.TotalQuantityIn, 0);
  const totalOut       = summary.reduce((a, b) => a + b.TotalQuantityOut, 0);
  const totalRemaining = summary.reduce((a, b) => a + b.RemainingQuantity, 0);
  const lowStock       = summary.filter(r => r.RemainingQuantity > 0 && r.RemainingQuantity < 10).length;

  const cards = [
    { label: 'Total Items',     value: summary.length, icon: '📦', from: 'from-teal-400',   to: 'to-cyan-400',   sub: 'Distinct items'         },
    { label: 'Total Received',  value: totalIn,        icon: '📥', from: 'from-violet-400', to: 'to-purple-500', sub: 'Units in stock'          },
    { label: 'Total Issued',    value: totalOut,       icon: '📤', from: 'from-orange-400', to: 'to-amber-400',  sub: 'Units issued out'        },
    { label: 'Remaining Stock', value: totalRemaining, icon: '📊', from: 'from-sky-400',    to: 'to-blue-500',   sub: `${lowStock} running low` },
  ];

  return (
    <Layout title="Dashboard" subtitle="Live overview of your store inventory">

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon, from, to, sub }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${from} ${to} flex items-center justify-center text-xl shadow-md`}>{icon}</div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
            </div>
            <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
            <p className="text-xs text-slate-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="font-bold text-slate-800">Stock Overview</p>
            <p className="text-xs text-slate-400 mt-0.5">All items current status</p>
          </div>
          <span className="text-xs font-semibold text-teal-600 bg-teal-50 border border-teal-100 px-3 py-1 rounded-full">{summary.length} Items</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                {['#','Item Name','Received','Issued','Remaining','Status'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((row, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-teal-50/40 transition-colors">
                  <td className="px-5 py-3.5 text-slate-400 text-xs">{i + 1}</td>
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
              {summary.length === 0 && (
                <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                  <p className="text-4xl mb-2 opacity-30">📭</p>No stock data yet
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
