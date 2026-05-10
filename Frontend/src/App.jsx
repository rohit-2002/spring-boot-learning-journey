import { useEffect, useState } from "react";

const API = "http://localhost:8080";

async function api(path, options) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json();
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [productForm, setProductForm] = useState({ name: "", price: 100 });
  const [inventoryForm, setInventoryForm] = useState({ productId: 1, quantity: 10 });
  const [orderForm, setOrderForm] = useState({ productId: 1, quantity: 1, mode: "feign" });

  async function refresh() {
    try {
      const [p, i, o] = await Promise.all([
        api("/api/products"),
        api("/api/inventory"),
        api("/api/orders")
      ]);
      setProducts(p);
      setInventory(i);
      setOrders(o);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function createProduct(e) {
    e.preventDefault();
    await api("/api/products", { method: "POST", body: JSON.stringify(productForm) });
    setProductForm({ name: "", price: 100 });
    await refresh();
  }

  async function createInventory(e) {
    e.preventDefault();
    await api("/api/inventory", { method: "POST", body: JSON.stringify(inventoryForm) });
    setInventoryForm({ productId: 1, quantity: 10 });
    await refresh();
  }

  async function placeOrder(e) {
    e.preventDefault();
    await api("/api/orders", { method: "POST", body: JSON.stringify(orderForm) });
    setOrderForm({ productId: 1, quantity: 1, mode: "feign" });
    await refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <h1 className="text-2xl font-bold text-slate-800">Phase 3 - Microservices Basics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Test independent services, gateway routing, Consul discovery, and REST/WebClient/Feign communication modes.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            <span className="ml-3 text-slate-600">Loading services...</span>
          </div>
        ) : (
          <>
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-semibold text-slate-700">Create Records</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormCard title="Add Product" color="blue" onSubmit={createProduct}>
                  <InputField label="Name" value={productForm.name} onChange={(v) => setProductForm({ ...productForm, name: v })} placeholder="Product name" required />
                  <InputField label="Price" type="number" value={productForm.price} onChange={(v) => setProductForm({ ...productForm, price: Number(v) })} required />
                  <Button color="blue">Save Product</Button>
                </FormCard>

                <FormCard title="Add Inventory" color="emerald" onSubmit={createInventory}>
                  <InputField label="Product ID" type="number" value={inventoryForm.productId} onChange={(v) => setInventoryForm({ ...inventoryForm, productId: Number(v) })} required />
                  <InputField label="Quantity" type="number" value={inventoryForm.quantity} onChange={(v) => setInventoryForm({ ...inventoryForm, quantity: Number(v) })} required />
                  <Button color="emerald">Save Inventory</Button>
                </FormCard>

                <FormCard title="Place Order" color="purple" onSubmit={placeOrder}>
                  <InputField label="Product ID" type="number" value={orderForm.productId} onChange={(v) => setOrderForm({ ...orderForm, productId: Number(v) })} required />
                  <InputField label="Quantity" type="number" value={orderForm.quantity} onChange={(v) => setOrderForm({ ...orderForm, quantity: Number(v) })} required />
                  <SelectField label="Mode" value={orderForm.mode} onChange={(v) => setOrderForm({ ...orderForm, mode: v })} options={[
                    { value: "rest", label: "REST" },
                    { value: "webclient", label: "WebClient" },
                    { value: "feign", label: "Feign (with fallback)" }
                  ]} />
                  <Button color="purple">Place Order</Button>
                </FormCard>
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold text-slate-700">Service Data</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <DataCard title="Products" rows={products} color="blue" />
                <DataCard title="Inventory" rows={inventory} color="emerald" />
                <DataCard title="Orders" rows={orders} color="purple" />
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function FormCard({ title, color, onSubmit, children }) {
  const colorClasses = {
    blue: { border: "border-l-blue-500", button: "bg-blue-600 hover:bg-blue-700" },
    emerald: { border: "border-l-emerald-500", button: "bg-emerald-600 hover:bg-emerald-700" },
    purple: { border: "border-l-purple-500", button: "bg-purple-600 hover:bg-purple-700" }
  };
  const colors = colorClasses[color];

  return (
    <form onSubmit={onSubmit} className={`rounded-lg bg-white p-4 shadow-sm border-l-4 ${colors.border}`}>
      <h3 className="mb-3 font-semibold text-slate-700">{title}</h3>
      <div className="space-y-3">{children}</div>
    </form>
  );
}

function InputField({ label, type = "text", value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      <input
        type={type}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      <select
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function Button({ color, children }) {
  const colorClasses = {
    blue: "bg-blue-600 hover:bg-blue-700",
    emerald: "bg-emerald-600 hover:bg-emerald-700",
    purple: "bg-purple-600 hover:bg-purple-700"
  };
  return (
    <button className={`w-full rounded-md ${colorClasses[color]} px-4 py-2 font-medium text-white transition-colors`}>
      {children}
    </button>
  );
}

function DataCard({ title, rows, color }) {
  const colorClasses = {
    blue: { header: "text-blue-700", border: "border-blue-200" },
    emerald: { header: "text-emerald-700", border: "border-emerald-200" },
    purple: { header: "text-purple-700", border: "border-purple-200" }
  };
  const colors = colorClasses[color];

  return (
    <div className={`rounded-lg bg-white shadow-sm border ${colors.border}`}>
      <div className={`border-b ${colors.border} px-4 py-3`}>
        <h3 className={`font-semibold ${colors.header}`}>{title} ({rows.length})</h3>
      </div>
      <div className="max-h-80 overflow-y-auto p-3">
        {rows.length === 0 ? (
          <p className="text-sm text-slate-400 italic">No records yet</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((row, index) => (
              <li key={index} className="rounded bg-slate-50 p-2 text-xs font-mono text-slate-700 break-all">
                {JSON.stringify(row)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
