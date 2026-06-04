import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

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

  const totalIn = data.reduce((a, b) => a + b.TotalQuantityIn, 0);
  const totalOut = data.reduce((a, b) => a + b.TotalQuantityOut, 0);
  const totalRemain = data.reduce((a, b) => a + b.RemainingQuantity, 0);
  const inStock = data.filter(r => r.RemainingQuantity >= 10).length;
  const lowStock = data.filter(r => r.RemainingQuantity > 0 && r.RemainingQuantity < 10).length;
  const outOfStock = data.filter(r => r.RemainingQuantity <= 0).length;

  return (
    <Layout title="Stock Report" subtitle="Daily stock status — items received, issued and remaining">

      {/* Summary mini-cards */}
      <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', marginBottom: '1.4rem' }}>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-body">
            <div className="stat-label">In Stock</div>
            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{inStock}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>
          <div className="stat-body">
            <div className="stat-label">Low Stock</div>
            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{lowStock}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">❌</div>
          <div className="stat-body">
            <div className="stat-label">Out of Stock</div>
            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{outOfStock}</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="report-controls">
          <div>
            <div className="report-date-label">Filter by Date</div>
            <input
              type="date"
              className="report-date-input"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={load} disabled={loading}>
            {loading ? '⏳ Loading...' : '📊 Generate Report'}
          </button>
          {date && (
            <button className="btn btn-secondary" onClick={() => { setDate(''); setTimeout(load, 0); }}>
              ✕ Clear Filter
            </button>
          )}
          <button className="btn btn-ghost" onClick={() => window.print()}>🖨️ Print</button>
        </div>

        <div className="report-info">
          ℹ️ {date ? `Showing transactions recorded on ${date}` : 'Showing all-time cumulative stock summary'}
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item Name</th>
                <th>Total Qty Received</th>
                <th>Total Qty Issued</th>
                <th>Remaining Qty</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <td className="td-muted">{i + 1}</td>
                  <td className="td-bold">{row.ItemName}</td>
                  <td>{row.TotalQuantityIn}</td>
                  <td>{row.TotalQuantityOut}</td>
                  <td className="td-bold">{row.RemainingQuantity}</td>
                  <td>
                    <span className={`badge ${
                      row.RemainingQuantity <= 0 ? 'badge-danger'
                      : row.RemainingQuantity < 10 ? 'badge-warning'
                      : 'badge-success'
                    }`}>
                      {row.RemainingQuantity <= 0 ? 'Out of Stock'
                        : row.RemainingQuantity < 10 ? 'Low Stock'
                        : 'In Stock'}
                    </span>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr className="empty-row">
                  <td colSpan="6">
                    <span className="empty-icon">📋</span>
                    No data available for the selected period
                  </td>
                </tr>
              )}
            </tbody>
            {data.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan="2">GRAND TOTAL</td>
                  <td>{totalIn}</td>
                  <td>{totalOut}</td>
                  <td>{totalRemain}</td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </Layout>
  );
}
