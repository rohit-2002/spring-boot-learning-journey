import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:8080/api';

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newOrder, setNewOrder] = useState({ product: '', quantity: 1, amount: 0 });

  const fetchData = async () => {
    try {
      const [ordersRes, paymentsRes, notifRes] = await Promise.all([
        fetch(`${API_URL}/orders`),
        fetch(`${API_URL}/payments`),
        fetch(`${API_URL}/notifications`)
      ]);
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (paymentsRes.ok) setPayments(await paymentsRes.json());
      if (notifRes.ok) setNotifications(await notifRes.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Polling every 3s
    return () => clearInterval(interval);
  }, []);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
      setNewOrder({ product: '', quantity: 1, amount: 0 });
      fetchData();
    } catch (err) {
      console.error('Error creating order:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (!status) return 'bg-slate-100 text-slate-800';
    switch (status.toUpperCase()) {
      case 'CONFIRMED': case 'SUCCESS': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'PENDING': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'FAILED': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'FALLBACK': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create Order Card */}
      <div className="lg:col-span-1">
        <div className="glass-panel rounded-2xl p-6 h-full border border-white/40">
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create New Order
          </h2>
          
          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none"
                placeholder="e.g. Wireless Headphones"
                value={newOrder.product}
                onChange={(e) => setNewOrder({ ...newOrder, product: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  className="w-full px-4 py-2 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  value={newOrder.quantity || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, quantity: e.target.value === '' ? '' : parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="w-full px-4 py-2 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 transition-all outline-none"
                  value={newOrder.amount || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, amount: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                />
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-primary-500/30 transform transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>
      </div>

      {/* Orders List */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Orders Card */}
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Orders Pipeline
            </span>
            <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{orders.length} total</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="pb-3 font-medium">ID</th>
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td colSpan="4" className="py-4 text-center text-slate-500 italic">No orders yet</td></tr>
                ) : orders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 font-medium text-slate-700">#{o.id}</td>
                    <td className="py-3">{o.product} <span className="text-slate-400 text-sm">x{o.quantity}</span></td>
                    <td className="py-3 font-medium">${o.amount.toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(o.status)}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Two Columns for Payments and Notifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Payments Card */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Payments Log
              </span>
            </h2>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {payments.length === 0 ? (
                <p className="text-center text-slate-500 italic py-2">No payments processed</p>
              ) : payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-white/60 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Order #{p.orderId}</p>
                    <p className="text-xs text-slate-500">${p.amount.toFixed(2)}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${getStatusColor(p.status)}`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications Card */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                Alerts & Notifications
              </span>
            </h2>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {notifications.length === 0 ? (
                <p className="text-center text-slate-500 italic py-2">No notifications</p>
              ) : notifications.map((n) => (
                <div key={n.id} className="p-3 bg-white/60 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${n.message.includes('failed') || n.message.includes('fallback') ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>
                  <div className="pl-3">
                    <p className="text-xs font-semibold text-slate-700 mb-1">Order #{n.orderId}</p>
                    <p className="text-sm text-slate-600 leading-tight">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
