import { useState } from 'react';
import {
  Clock,
  Phone,
  User,
  CheckCircle2,
  ChefHat,
  PackageCheck,
  XCircle,
  CreditCard,
  Banknote,
} from 'lucide-react';
import { formatRupees } from '../lib/supabase';

const FILTERS = [
  { key: 'active', label: 'All Active' },
  { key: 'pending', label: 'Pending' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready for Pickup' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const STATUS_STYLES = {
  pending: {
    label: 'Pending',
    pill: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
  },
  preparing: {
    label: 'Preparing',
    pill: 'bg-[#FF7A00]/15 text-[#FF7A00] border-[#FF7A00]/40',
  },
  ready: {
    label: 'Ready for Pickup',
    pill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/50',
  },
  completed: {
    label: 'Completed',
    pill: 'bg-sky-500/15 text-sky-400 border-sky-500/40',
  },
  cancelled: {
    label: 'Cancelled',
    pill: 'bg-rose-500/15 text-rose-400 border-rose-500/40',
  },
};

export default function OrdersBoard({
  orders,
  usersMap,
  onUpdateStatus,
  loading,
}) {
  const [filter, setFilter] = useState('active');
  const [updatingId, setUpdatingId] = useState(null);

  const countFor = (key) => {
    if (key === 'active') {
      return orders.filter((o) =>
        ['pending', 'preparing', 'ready'].includes(o.status)
      ).length;
    }
    return orders.filter((o) => o.status === key).length;
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === 'active') {
      return ['pending', 'preparing', 'ready'].includes(o.status);
    }
    return o.status === filter;
  });

  const handleAction = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-12 text-center text-[#9E9E9E]">
        Loading live kitchen orders...
      </div>
    );
  }

  return (
    <div>
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = countFor(f.key);
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 ${
                active
                  ? 'bg-[#FF7A00] text-[#111111] border-[#FF7A00] shadow-[0_0_16px_rgba(255,122,0,0.3)]'
                  : 'bg-[#1A1A1A] text-[#9E9E9E] border-[#2A2A2A] hover:border-[#3A3A3A] hover:text-white'
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                  active
                    ? 'bg-[#111111]/20 text-[#111111]'
                    : 'bg-[#252525] text-white'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-12 text-center">
          <p className="text-lg font-semibold text-white">
            No orders in this queue
          </p>
          <p className="text-sm text-[#9E9E9E] mt-1">
            New student pre-orders will appear here automatically in real time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOrders.map((order) => {
            const student = usersMap[order.user_id] || {};
            const studentName =
              order.customer_name || student.full_name || 'Student';
            const studentPhone =
              order.customer_phone || student.phone || '—';
            const style = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            const total = Number(order.total_amount || 0);
            const isCash = order.payment_method === 'cash';
            const advancePaid = Number(
              order.advance_paid ?? (isCash ? Math.min(25, total) : total)
            );
            const remaining = Math.max(0, total - advancePaid);
            const isReady = order.status === 'ready';
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className={`bg-[#1A1A1A] rounded-2xl p-5 flex flex-col justify-between border transition-all ${
                  isReady
                    ? 'border-emerald-500/70 shadow-[0_0_24px_rgba(16,185,129,0.16)]'
                    : 'border-[#2A2A2A]'
                }`}
              >
                <div>
                  {/* Header: Token + Order ID + Status */}
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#262626]">
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="bg-[#111111] border border-[#FF7A00]/40 rounded-xl px-3.5 py-2 text-center">
                        <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-[#9E9E9E]">
                          Token
                        </span>
                        <span className="text-2xl font-black text-[#FF7A00] leading-none">
                          {order.token_number || '1000'}
                        </span>
                      </div>
                      <div>
                        <span className="text-base font-extrabold text-white block">
                          {order.order_code || order.order_number || '#QB0000'}
                        </span>
                        <span
                          className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${style.pill}`}
                        >
                          {style.label}
                        </span>
                      </div>
                    </div>

                    <div className="text-right max-w-full">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7A00] bg-[#FF7A00]/10 border border-[#FF7A00]/30 rounded-lg px-2.5 py-1 max-w-[175px] truncate">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {order.pickup_time || 'ASAP (~15 min)'}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Student Info */}
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs text-[#9E9E9E] border-b border-[#262626]">
                    <span className="inline-flex items-center gap-1.5 text-white font-medium">
                      <User className="w-3.5 h-3.5 text-[#FF7A00]" />
                      {studentName}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#6E6E73]" />
                      {studentPhone}
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="py-3 space-y-2 border-b border-[#262626]">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={`${item.menu_item_id || idx}-${idx}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-white font-medium">
                          <span className="text-[#FF7A00] font-bold mr-2">
                            {item.quantity}x
                          </span>
                          {item.name}
                        </span>
                        <span className="text-[#9E9E9E] font-medium">
                          {formatRupees(Number(item.price) * Number(item.quantity))}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Payment Breakdown */}
                  <div className="py-3">
                    {isCash ? (
                      <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 text-xs">
                        <Banknote className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-amber-300 block">
                            Cash at Counter
                          </span>
                          <span className="text-[#9E9E9E]">
                            {formatRupees(advancePaid)} Advance Paid •{' '}
                            <strong className="text-white">
                              Collect {formatRupees(remaining)} at Counter
                            </strong>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
                          <CreditCard className="w-4 h-4" />
                          UPI
                        </span>
                        <span className="font-bold text-white">
                          Paid {formatRupees(total)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {['pending', 'preparing', 'ready'].includes(order.status) && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {order.status === 'pending' && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleAction(order.id, 'preparing')}
                        className="flex-1 min-w-[150px] h-10 px-3 rounded-xl bg-[#FF7A00] hover:bg-[#ff8c1a] text-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
                      >
                        <ChefHat className="w-4 h-4 shrink-0" />
                        Accept &amp; Prepare
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleAction(order.id, 'ready')}
                        className="flex-1 min-w-[165px] h-10 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
                      >
                        <PackageCheck className="w-4 h-4 shrink-0" />
                        Mark Ready for Pickup
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleAction(order.id, 'completed')}
                        className="flex-1 min-w-[165px] h-10 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#111111] font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Complete / Picked Up
                      </button>
                    )}

                    <button
                      disabled={isUpdating}
                      onClick={() => handleAction(order.id, 'cancelled')}
                      title="Cancel Order"
                      className="h-10 px-3 rounded-xl bg-[#222222] hover:bg-rose-500/20 text-[#9E9E9E] hover:text-rose-400 border border-[#2A2A2A] hover:border-rose-500/40 text-xs font-semibold flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
