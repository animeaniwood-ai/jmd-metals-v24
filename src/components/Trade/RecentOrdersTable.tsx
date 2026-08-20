import React from 'react';
import { useMetal } from '../../context/MetalContext';
import { MetalItem } from '../../types';
import { Layers, ArrowRight, CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

interface RecentOrdersTableProps {
  metal: MetalItem;
  isDark?: boolean;
}

export const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({ metal }) => {
  const { orders, setActiveTab } = useMetal();

  // Filter orders created by the user for this specific metal
  const liveOrders = orders.filter((o) => o.metalId === metal.id || o.symbol === metal.symbol);

  return (
    <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-3 sm:p-4 text-[#111111] space-y-3 font-sans">
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-2.5">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#B87333]" />
          <h3 className="text-xs font-black uppercase tracking-wider font-mono text-[#111111]">
            RECENT ORDERS — {metal.symbol}
          </h3>
        </div>

        <button
          onClick={() => setActiveTab('orders')}
          className="text-xs font-extrabold text-[#8C5120] hover:text-[#703D16] flex items-center gap-1 transition-colors"
        >
          <span>All Orders</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {liveOrders.length === 0 ? (
        <div className="bg-white rounded-lg border border-[#E5D7C5] p-6 text-center space-y-1.5 font-sans">
          <div className="inline-flex p-2 rounded-full bg-[#FAF7F2] border border-[#E8E0D5] text-[#8C7A6B] mb-1">
            <Clock className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-black text-[#111111] uppercase tracking-wider font-mono">
            NO ORDERS YET
          </h4>
          <p className="text-[11px] text-[#8C7A6B]">
            No paper trading orders placed for {metal.name} ({metal.symbol}) in this session.
          </p>
        </div>
      ) : (
        /* COMPACT PROFESSIONAL TABLE */
        <div className="overflow-x-auto bg-white rounded-lg border border-[#E5D7C5]">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#E5D7C5] bg-[#FAF7F2] text-[10px] font-extrabold text-[#8C7A6B] uppercase">
                <th className="py-2 px-3">Order ID</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Quantity</th>
                <th className="py-2 px-3">Price</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EFE6]">
              {liveOrders.map((order) => {
                const isBuy = order.type === 'BUY';
                const isCompleted = order.status === 'Completed';
                const isRejected = order.status === 'Rejected';
                const isCancelled = order.status === 'Cancelled';
                const isOpen = order.status === 'Open';

                return (
                  <tr key={order.id} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="py-2 px-3 font-bold text-[#111111]">{order.id}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          isBuy ? 'bg-[#198754]/10 text-[#198754]' : 'bg-[#DC3545]/10 text-[#DC3545]'
                        }`}
                      >
                        {order.type} {order.orderType === 'LIMIT' ? 'LIMIT' : 'MKT'}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-bold text-[#111111]">
                      {order.quantity} {order.unit}
                    </td>
                    <td className="py-2 px-3 font-bold text-[#111111]">
                      ₹{(order.pricePerUnit || order.limitPrice || metal.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                          isCompleted
                            ? 'text-[#198754]'
                            : isRejected || isCancelled
                            ? 'text-[#DC3545]'
                            : 'text-[#F59E0B]'
                        }`}
                      >
                        {isCompleted && <CheckCircle2 className="w-3 h-3" />}
                        {(isRejected || isCancelled) && <XCircle className="w-3 h-3" />}
                        {isOpen && <Clock className="w-3 h-3" />}
                        {order.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right font-medium text-[#6F665D]">
                      {order.executionDate || order.orderDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
