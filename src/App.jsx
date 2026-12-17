import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  ClipboardList,
  LogOut,
  RefreshCw,
  Utensils,
  Zap,
} from 'lucide-react';
import AdminLogin, { ADMIN_SESSION_KEY } from './components/AdminLogin';
import MenuManager from './components/MenuManager';
import OrdersBoard from './components/OrdersBoard';
import SummaryBar from './components/SummaryBar';
import { playOrderChime } from './lib/sound';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const DEMO_USERS = {
  'demo-u1': { id: 'demo-u1', full_name: 'Aarav Sharma', phone: '+919876543210' },
  'demo-u2': { id: 'demo-u2', full_name: 'Priya Nair', phone: '+919123456780' },
};

const DEMO_ORDERS = [
  {
    id: 'demo-o1',
    order_code: '#QB7892',
    token_number: '1234',
    user_id: 'demo-u1',
    items: [
      { menu_item_id: 'm1', name: 'Idli', price: 30, quantity: 2 },
      { menu_item_id: 'm2', name: 'Bread Omelette', price: 20, quantity: 1 },
    ],
    subtotal: 80,
    tax_and_fee: 20,
    total_amount: 100,
    advance_paid: 25,
    pickup_time: '1:00 PM',
    payment_method: 'cash',
    status: 'pending',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-o2',
    order_code: '#QB7891',
    token_number: '4521',
    user_id: 'demo-u2',
    items: [
      { menu_item_id: 'm4', name: 'Chicken Fried Rice', price: 90, quantity: 1 },
    ],
    subtotal: 90,
    tax_and_fee: 20,
    total_amount: 110,
    advance_paid: 110,
    pickup_time: 'As soon as possible (~15 min)',
    payment_method: 'upi',
    status: 'preparing',
    created_at: new Date().toISOString(),
  },
];

const DEMO_MENU = [
  {
    id: 'demo-m1',
    name: 'Idli',
    description: 'Soft steamed rice cakes with chutney & sambar.',
    price: 30,
    category: 'Breakfast',
    is_veg: true,
    is_available: true,
    prep_time_minutes: 10,
  },
  {
    id: 'demo-m2',
    name: 'Bread Omelette',
    description: 'Toasted bread with spicy egg omelette filling.',
    price: 20,
    category: 'Breakfast',
    is_veg: false,
    is_available: true,
    prep_time_minutes: 8,
  },
  {
    id: 'demo-m3',
    name: 'Chicken Fried Rice',
    description: 'Stir-fried rice with chicken, veggies & spices.',
    price: 90,
    category: 'Lunch',
    is_veg: false,
    is_available: true,
    prep_time_minutes: 15,
  },
  {
    id: 'demo-m4',
    name: 'Samosa',
    description: 'Crispy pastry filled with spicy potato mixture.',
    price: 30,
    category: 'Snacks',
    is_veg: true,
    is_available: false,
    prep_time_minutes: 5,
  },
];

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('orders');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const [orders, setOrders] = useState(isSupabaseConfigured ? [] : DEMO_ORDERS);
  const [usersMap, setUsersMap] = useState(
    isSupabaseConfigured ? {} : DEMO_USERS
  );
  const [menuItems, setMenuItems] = useState(
    isSupabaseConfigured ? [] : DEMO_MENU
  );
  const [loadingOrders, setLoadingOrders] = useState(isSupabaseConfigured);
  const [loadingMenu, setLoadingMenu] = useState(isSupabaseConfigured);

  const fetchAllData = async () => {
    if (!isSupabaseConfigured || !supabase) return;

    setLoadingOrders(true);
    setLoadingMenu(true);

    const [ordersRes, usersRes, menuRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('users').select('id, full_name, phone'),
      supabase.from('menu_items').select('*').order('name', { ascending: true }),
    ]);

    if (!ordersRes.error && ordersRes.data) {
      setOrders(ordersRes.data);
    }
    if (!usersRes.error && usersRes.data) {
      const map = {};
      for (const u of usersRes.data) {
        map[u.id] = u;
      }
      setUsersMap(map);
    }
    if (!menuRes.error && menuRes.data) {
      setMenuItems(menuRes.data);
    }

    setLoadingOrders(false);
    setLoadingMenu(false);
  };

  useEffect(() => {
    if (!session || !isSupabaseConfigured || !supabase) return;

    fetchAllData();

    const ordersChannel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            if (soundRef.current) playOrderChime();
            setOrders((prev) => [
              payload.new,
              ...prev.filter((o) => o.id !== payload.new.id),
            ]);
            // Ensure student metadata is loaded if new user
            if (payload.new.user_id) {
              supabase
                .from('users')
                .select('id, full_name, phone')
                .eq('id', payload.new.user_id)
                .maybeSingle()
                .then(({ data }) => {
                  if (data) {
                    setUsersMap((prev) => ({ ...prev, [data.id]: data }));
                  }
                });
            }
          } else if (payload.eventType === 'UPDATE') {
            setOrders((prev) =>
              prev.map((o) => (o.id === payload.new.id ? payload.new : o))
            );
          } else if (payload.eventType === 'DELETE') {
            setOrders((prev) => prev.filter((o) => o.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    const menuChannel = supabase
      .channel('admin-menu-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMenuItems((prev) =>
              [...prev, payload.new].sort((a, b) =>
                a.name.localeCompare(b.name)
              )
            );
          } else if (payload.eventType === 'UPDATE') {
            setMenuItems((prev) =>
              prev.map((m) => (m.id === payload.new.id ? payload.new : m))
            );
          } else if (payload.eventType === 'DELETE') {
            setMenuItems((prev) => prev.filter((m) => m.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(menuChannel);
    };
  }, [session]);

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );

    if (!isSupabaseConfigured || !supabase) return;
    await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);
  };

  const handleToggleAvailability = async (itemId, nextAvailable) => {
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === itemId ? { ...m, is_available: nextAvailable } : m
      )
    );

    if (!isSupabaseConfigured || !supabase) return;
    await supabase
      .from('menu_items')
      .update({ is_available: nextAvailable })
      .eq('id', itemId);
  };

  const handleSaveDish = async (dishPayload, existingId) => {
    if (!isSupabaseConfigured || !supabase) {
      if (existingId) {
        setMenuItems((prev) =>
          prev.map((m) => (m.id === existingId ? { ...m, ...dishPayload } : m))
        );
      } else {
        setMenuItems((prev) => [
          ...prev,
          { id: `demo-${Date.now()}`, ...dishPayload },
        ]);
      }
      return;
    }

    if (existingId) {
      const { data } = await supabase
        .from('menu_items')
        .update(dishPayload)
        .eq('id', existingId)
        .select()
        .single();
      if (data) {
        setMenuItems((prev) => prev.map((m) => (m.id === data.id ? data : m)));
      }
    } else {
      const { data } = await supabase
        .from('menu_items')
        .insert(dishPayload)
        .select()
        .single();
      if (data) {
        setMenuItems((prev) =>
          [...prev, data].sort((a, b) => a.name.localeCompare(b.name))
        );
      }
    }
  };

  const handleDeleteDish = async (itemId) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== itemId));
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.from('menu_items').delete().eq('id', itemId);
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setSession(null);
  };

  if (!session) {
    return <AdminLogin onLoginSuccess={setSession} />;
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0E0E0E]/95 backdrop-blur border-b border-[#1F1F1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FF7A00] -rotate-12 flex items-center justify-center shadow-[0_0_16px_rgba(255,122,0,0.35)]">
              <Zap className="w-5 h-5 text-[#111111] fill-[#111111]" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">
                Quick <span className="text-[#FF7A00]">Byte</span>
              </span>
              <span className="hidden sm:inline-block ml-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E9E9E] bg-[#1A1A1A] border border-[#2A2A2A] px-2.5 py-0.5 rounded-full">
                Kitchen Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                soundEnabled
                  ? 'bg-[#FF7A00]/15 border-[#FF7A00]/40 text-[#FF7A00]'
                  : 'bg-[#1A1A1A] border-[#2A2A2A] text-[#9E9E9E]'
              }`}
              title="Toggle new order chime"
            >
              {soundEnabled ? (
                <Bell className="w-3.5 h-3.5" />
              ) : (
                <BellOff className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                Sound Alerts: {soundEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {isSupabaseConfigured && (
              <button
                onClick={fetchAllData}
                className="h-9 px-3 rounded-xl bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-xs font-semibold text-[#9E9E9E] hover:text-white flex items-center gap-1.5 transition-colors"
                title="Refresh data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sync</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="h-9 px-3 rounded-xl bg-[#1A1A1A] hover:bg-rose-500/15 border border-[#2A2A2A] hover:border-rose-500/40 text-xs font-semibold text-[#9E9E9E] hover:text-rose-400 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {!isSupabaseConfigured && (
          <div className="mb-5 bg-[#FF7A00]/10 border border-[#FF7A00]/40 rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#FF7A00] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Preview Mode:</strong> Add your Supabase URL &amp; Anon Key in{' '}
              <code className="bg-black/40 px-1.5 py-0.5 rounded">
                src/lib/supabase.js
              </code>{' '}
              for live sync with the Student app.
            </span>
          </div>
        )}

        {/* Today's Summary Bar */}
        <SummaryBar orders={orders} />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#242424] pb-4 mb-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`h-11 px-5 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'orders'
                ? 'bg-[#FF7A00] text-[#111111] shadow-[0_0_20px_rgba(255,122,0,0.3)]'
                : 'bg-[#1A1A1A] text-[#9E9E9E] border border-[#2A2A2A] hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Live Orders Board
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`h-11 px-5 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'menu'
                ? 'bg-[#FF7A00] text-[#111111] shadow-[0_0_20px_rgba(255,122,0,0.3)]'
                : 'bg-[#1A1A1A] text-[#9E9E9E] border border-[#2A2A2A] hover:text-white'
            }`}
          >
            <Utensils className="w-4 h-4" />
            Menu &amp; Stock Manager
          </button>
        </div>

        {activeTab === 'orders' ? (
          <OrdersBoard
            orders={orders}
            usersMap={usersMap}
            onUpdateStatus={handleUpdateOrderStatus}
            loading={loadingOrders}
          />
        ) : (
          <MenuManager
            menuItems={menuItems}
            onToggleAvailability={handleToggleAvailability}
            onSaveDish={handleSaveDish}
            onDeleteDish={handleDeleteDish}
            loading={loadingMenu}
          />
        )}
      </main>
    </div>
  );
}
