import { useEffect, useState } from "react";
import api from "../../api/api";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/admin/orders").then((res) => {
      if (res.data?.success) setOrders(res.data.data || []);
    }).catch((err) => console.error(err));
  }, []);

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <h1 className="text-xl font-extrabold text-slate-900">System Orders</h1>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-700">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b">
            <tr>
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-emerald-50/40">
                <td className="px-5 py-3 font-bold">#{o.id}</td>
                <td className="px-5 py-3">{o.customer_name || "Guest"}</td>
                <td className="px-5 py-3">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-[#164b3b]">
                    {o.status}
                  </span>
                </td>
                <td className="px-5 py-3 font-bold">₹{o.total_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;