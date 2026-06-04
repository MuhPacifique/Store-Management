import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../api';

export default function Dashboard() {
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    api.get('/report').then(r => setSummary(r.data)).catch(() => {});
  }, []);

  const totalIn = summary.reduce((a, b) => a + b.TotalQuantityIn, 0);
  const totalOut = summary.reduce((a, b) => a + b.TotalQuantityOut, 0);
  const totalRemaining = summary.reduce((a, b) => a + b.RemainingQuantity, 0);
  const lowStock = summary.filter(r => r.RemainingQuantity > 0 && r.RemainingQuantity < 10).length;

  return (
    <Layout title="Dashboard" subtitle="Overview of your store inventory">
      <div className="cards-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div className="stat-body">
            <div className="stat-label">Total Items</div>
            <div className="stat-value">{summary.length}</div>
            <div className="stat-sub">Distinct items tracked</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📥</div>
          <div className="stat-body">
            <div className="stat-label">Total Received</div>
            <div className="stat-value">{totalIn}</div>
            <div className="stat-sub">Units received in stock</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">📤</div>
          <div className="stat-body">
            <div className="stat-label">Total Issued</div>
            <div className="stat-value">{totalOut}</div>
            <div className="stat-sub">Units issued out</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚠️</div>
          <div className="stat-body">
            <div className="stat-label">Remaining Stock</div>
            <div className="stat-value">{totalRemaining}</div>
            <div className="stat-sub">{lowStock} item{lowStock !== 1 ? 's' : ''} running low</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Stock Overview</div>
            <div className="panel-sub">Current inventory status for all items</div>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Item Name</th>
                <th>Total Received</th>
                <th>Total Issued</th>
                <th>Remaining Qty</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row, i) => (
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
              {summary.length === 0 && (
                <tr className="empty-row">
                  <td colSpan="6">
                    <span className="empty-icon">📭</span>
                    No stock data available yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
