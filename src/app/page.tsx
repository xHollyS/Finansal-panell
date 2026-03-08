"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "yemek", label: "Yemek", emoji: "🍽️", color: "#f97316" },
  { id: "market", label: "Market", emoji: "🛒", color: "#22c55e" },
  { id: "ulasim", label: "Ulaşım", emoji: "🚗", color: "#3b82f6" },
  { id: "faturalar", label: "Faturalar", emoji: "⚡", color: "#eab308" },
  { id: "abonelikler", label: "Abonelikler", emoji: "📱", color: "#8b5cf6" },
  { id: "eglence", label: "Eğlence", emoji: "🎬", color: "#ec4899" },
  { id: "saglik", label: "Sağlık", emoji: "❤️", color: "#ef4444" },
  { id: "alisveris", label: "Alışveriş", emoji: "🛍️", color: "#06b6d4" },
  { id: "diger", label: "Diğer", emoji: "📦", color: "#94a3b8" },
];

const PAYMENT_METHODS = ["Nakit", "Kredi Kartı", "Banka"];
const MONTHS_TR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const FULL_MONTHS_TR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

// ─── INITIAL DATA ──────────────────────────────────────────────────────────────
const now = new Date();
const y = now.getFullYear();
const m = String(now.getMonth() + 1).padStart(2, "0");

const INITIAL_EXPENSES = [
  { id: 1, amount: 450, category: "yemek", date: `${y}-${m}-02`, desc: "Restoran akşam yemeği", method: "Kredi Kartı" },
  { id: 2, amount: 1200, category: "market", date: `${y}-${m}-03`, desc: "Haftalık market alışverişi", method: "Banka" },
  { id: 3, amount: 800, category: "ulasim", date: `${y}-${m}-04`, desc: "Benzin", method: "Kredi Kartı" },
  { id: 4, amount: 320, category: "yemek", date: `${y}-${m}-05`, desc: "Öğle yemeği", method: "Nakit" },
  { id: 5, amount: 2400, category: "faturalar", date: `${y}-${m}-06`, desc: "Elektrik faturası", method: "Banka" },
  { id: 6, amount: 680, category: "eglence", date: `${y}-${m}-08`, desc: "Sinema + yemek", method: "Kredi Kartı" },
  { id: 7, amount: 250, category: "saglik", date: `${y}-${m}-10`, desc: "Eczane", method: "Nakit" },
  { id: 8, amount: 3200, category: "alisveris", date: `${y}-${m}-11`, desc: "Giyim alışverişi", method: "Kredi Kartı" },
  { id: 9, amount: 560, category: "yemek", date: `${y}-${m}-12`, desc: "Kahvaltı + öğle", method: "Nakit" },
  { id: 10, amount: 900, category: "market", date: `${y}-${m}-14`, desc: "Market", method: "Banka" },
];

const INITIAL_SUBSCRIPTIONS = [
  { id: 1, name: "Netflix", amount: 199, day: 5, icon: "🎬", active: true },
  { id: 2, name: "Spotify", amount: 59, day: 10, icon: "🎵", active: true },
  { id: 3, name: "YouTube Premium", amount: 139, day: 15, icon: "📺", active: true },
  { id: 4, name: "Microsoft 365", amount: 299, day: 20, icon: "💼", active: true },
];

const INITIAL_BILLS = [
  { id: 1, name: "Elektrik", amount: 2400, dueDate: `${y}-${m}-15`, paid: false, category: "elektrik", note: "" },
  { id: 2, name: "Su", amount: 380, dueDate: `${y}-${m}-18`, paid: true, category: "su", note: "Ödendi" },
  { id: 3, name: "İnternet", amount: 450, dueDate: `${y}-${m}-20`, paid: false, category: "internet", note: "" },
  { id: 4, name: "Telefon", amount: 650, dueDate: `${y}-${m}-25`, paid: false, category: "telefon", note: "" },
];

const INITIAL_BUDGETS = {
  total: 15000,
  categories: {
    yemek: 2000, market: 2000, ulasim: 1500, faturalar: 3000,
    abonelikler: 800, eglence: 1000, saglik: 500, alisveris: 2000, diger: 500
  }
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
const fmtNum = (n) => new Intl.NumberFormat("tr-TR").format(n);
const getCat = (id) => CATEGORIES.find(c => c.id === id) || { label: id, emoji: "📦", color: "#94a3b8" };

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #2d3748", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 18, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 22, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── FORM INPUT ───────────────────────────────────────────────────────────────
function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", color: "#94a3b8", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
      <input
        {...props}
        style={{
          width: "100%", padding: "10px 14px", background: "#0f1318",
          border: "1px solid #2d3748", borderRadius: 10, color: "#e2e8f0",
          fontSize: 14, outline: "none", boxSizing: "border-box",
          ...(props.style || {})
        }}
      />
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", color: "#94a3b8", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
      <select
        {...props}
        style={{
          width: "100%", padding: "10px 14px", background: "#0f1318",
          border: "1px solid #2d3748", borderRadius: 10, color: "#e2e8f0",
          fontSize: 14, outline: "none", boxSizing: "border-box"
        }}
      >
        {children}
      </select>
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", color: "#94a3b8", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>{label}</label>}
      <textarea
        {...props}
        rows={3}
        style={{
          width: "100%", padding: "10px 14px", background: "#0f1318",
          border: "1px solid #2d3748", borderRadius: 10, color: "#e2e8f0",
          fontSize: 14, outline: "none", boxSizing: "border-box", resize: "vertical"
        }}
      />
    </div>
  );
}

function Btn({ children, variant = "primary", onClick, style = {}, disabled }) {
  const base = {
    padding: "10px 20px", borderRadius: 10, border: "none", cursor: disabled ? "not-allowed" : "pointer",
    fontWeight: 600, fontSize: 14, transition: "all 0.2s", opacity: disabled ? 0.5 : 1, ...style
  };
  const variants = {
    primary: { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff" },
    danger: { background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "#fff" },
    ghost: { background: "transparent", color: "#94a3b8", border: "1px solid #2d3748" },
    success: { background: "linear-gradient(135deg, #22c55e, #16a34a)", color: "#fff" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>{children}</button>;
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ title, value, sub, icon, color = "#6366f1", trend }) {
  return (
    <div style={{
      background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: "20px 24px",
      position: "relative", overflow: "hidden"
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: "16px 16px 0 0" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ color: "#64748b", fontSize: 13, fontWeight: 500, margin: "0 0 8px" }}>{title}</p>
          <p style={{ color: "#e2e8f0", fontSize: 24, fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.5px" }}>{value}</p>
          {sub && <p style={{ color: trend > 0 ? "#ef4444" : trend < 0 ? "#22c55e" : "#64748b", fontSize: 12, margin: 0 }}>{sub}</p>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ expenses, subscriptions, bills, budgets, goldData, categories }) {
  const thisMonth = `${y}-${m}`;
  const monthExpenses = expenses.filter(e => e.date.startsWith(thisMonth));
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const subTotal = subscriptions.filter(s => s.active).reduce((s, sub) => s + sub.amount, 0);
  const remaining = budgets.total - totalSpent;
  const usedPct = Math.min(100, (totalSpent / budgets.total) * 100);

  // Pie data
  const catMap = {};
  monthExpenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
  const pieData = Object.entries(catMap).map(([id, val]) => ({ name: getCat(id).label, value: val, color: getCat(id).color })).sort((a, b) => b.value - a.value);

  // Monthly trend (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(y, now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const total = expenses.filter(e => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
    return { month: MONTHS_TR[d.getMonth()], total };
  });

  // Upcoming bills (unpaid, within 7 days)
  const today = new Date();
  const upcomingBills = bills.filter(b => {
    if (b.paid) return false;
    const diff = (new Date(b.dueDate) - today) / 86400000;
    return diff >= 0 && diff <= 7;
  });

  // Last transactions
  const recent = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  // Prev month comparison
  const prevM = String(now.getMonth()).padStart(2, "0") || "12";
  const prevY = now.getMonth() === 0 ? y - 1 : y;
  const prevMonthExpenses = expenses.filter(e => e.date.startsWith(`${prevY}-${prevM}`));
  const prevTotal = prevMonthExpenses.reduce((s, e) => s + e.amount, 0);
  const changePct = prevTotal > 0 ? ((totalSpent - prevTotal) / prevTotal * 100).toFixed(0) : null;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Genel Bakış</h2>
        <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>{FULL_MONTHS_TR[now.getMonth()]} {y}</p>
      </div>

      {/* Alert for upcoming bills */}
      {upcomingBills.length > 0 && (
        <div style={{ background: "#422006", border: "1px solid #92400e", borderRadius: 12, padding: "12px 16px", marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <p style={{ color: "#fbbf24", fontWeight: 600, margin: "0 0 2px", fontSize: 14 }}>Yaklaşan Faturalar</p>
            <p style={{ color: "#d97706", margin: 0, fontSize: 13 }}>
              {upcomingBills.map(b => `${b.name} (${fmt(b.amount)})`).join(" · ")}
            </p>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard title="Bu Ay Harcama" value={fmt(totalSpent)} icon="💸" color="#ef4444"
          sub={changePct ? `Geçen aya göre ${changePct > 0 ? "+" : ""}${changePct}%` : "İlk ay"}
          trend={Number(changePct)} />
        <StatCard title="Aylık Bütçe" value={fmt(budgets.total)} icon="🎯" color="#6366f1" />
        <StatCard title="Kalan Bütçe" value={fmt(remaining)} icon="💰" color={remaining > 0 ? "#22c55e" : "#ef4444"} sub={`%${usedPct.toFixed(0)} kullanıldı`} />
        <StatCard title="Toplam Abonelik" value={fmt(subTotal)} icon="📱" color="#8b5cf6" sub={`${subscriptions.filter(s => s.active).length} aktif abonelik`} />
        {goldData && (
          <StatCard title="Altın Değeri" value={fmt(goldData.grams * goldData.price)} icon="🥇" color="#f59e0b"
            sub={`${fmtNum(goldData.grams)}g × ${fmt(goldData.price)}`} />
        )}
      </div>

      {/* Budget progress */}
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <h3 style={{ color: "#e2e8f0", fontSize: 16, fontWeight: 600, margin: "0 0 16px" }}>Bütçe Kullanımı</h3>
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ color: "#94a3b8", fontSize: 13 }}>Toplam Bütçe</span>
            <span style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600 }}>{fmt(totalSpent)} / {fmt(budgets.total)}</span>
          </div>
          <div style={{ height: 10, background: "#0f1318", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${usedPct}%`, background: usedPct > 90 ? "#ef4444" : usedPct > 70 ? "#f59e0b" : "#6366f1", borderRadius: 99, transition: "width 0.6s" }} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10, marginTop: 16 }}>
          {CATEGORIES.map(cat => {
            const spent = monthExpenses.filter(e => e.category === cat.id).reduce((s, e) => s + e.amount, 0);
            const budget = budgets.categories[cat.id] || 0;
            if (!budget) return null;
            const pct = Math.min(100, (spent / budget) * 100);
            return (
              <div key={cat.id} style={{ background: "#0f1318", borderRadius: 10, padding: "10px 12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>{cat.emoji} {cat.label}</span>
                  <span style={{ color: pct > 100 ? "#ef4444" : "#64748b", fontSize: 11 }}>{pct.toFixed(0)}%</span>
                </div>
                <div style={{ height: 4, background: "#1a1f2e", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: pct > 90 ? "#ef4444" : cat.color, borderRadius: 99 }} />
                </div>
                <p style={{ color: "#64748b", fontSize: 11, margin: "4px 0 0", textAlign: "right" }}>{fmt(spent)}/{fmt(budget)}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: "#e2e8f0", fontSize: 16, fontWeight: 600, margin: "0 0 16px" }}>Aylık Harcama Trendi</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0" }}
                formatter={v => [fmt(v), "Harcama"]} />
              <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#cg)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: "#e2e8f0", fontSize: 16, fontWeight: 600, margin: "0 0 16px" }}>Kategori Dağılımı</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0" }}
                  formatter={v => [fmt(v)]} />
                <Legend formatter={v => <span style={{ color: "#94a3b8", fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>Bu ay harcama yok</div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
        <h3 style={{ color: "#e2e8f0", fontSize: 16, fontWeight: 600, margin: "0 0 16px" }}>Son İşlemler</h3>
        {recent.length === 0 ? (
          <p style={{ color: "#64748b", textAlign: "center", padding: "20px 0" }}>Henüz harcama yok</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {recent.map(e => {
              const cat = getCat(e.category);
              return (
                <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "#0f1318", borderRadius: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {cat.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: "#e2e8f0", fontWeight: 500, margin: "0 0 2px", fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.desc || cat.label}</p>
                    <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>{e.date} · {e.method}</p>
                  </div>
                  <span style={{ color: "#ef4444", fontWeight: 700, fontSize: 15 }}>-{fmt(e.amount)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── EXPENSES ─────────────────────────────────────────────────────────────────
function Expenses({ expenses, setExpenses, customCategories }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [filter, setFilter] = useState({ cat: "", method: "", month: `${y}-${m}`, search: "" });
  const allCats = [...CATEGORIES, ...customCategories];

  const filtered = useMemo(() => expenses.filter(e => {
    if (filter.cat && e.category !== filter.cat) return false;
    if (filter.method && e.method !== filter.method) return false;
    if (filter.month && !e.date.startsWith(filter.month)) return false;
    if (filter.search && !e.desc.toLowerCase().includes(filter.search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(b.date) - new Date(a.date)), [expenses, filter]);

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  function openAdd() { setEditItem(null); setModal(true); }
  function openEdit(e) { setEditItem(e); setModal(true); }

  function save(data) {
    if (editItem) {
      setExpenses(prev => prev.map(e => e.id === editItem.id ? { ...editItem, ...data } : e));
    } else {
      setExpenses(prev => [...prev, { ...data, id: Date.now() }]);
    }
    setModal(false);
  }

  function del(id) {
    if (confirm("Bu harcamayı silmek istiyor musunuz?")) setExpenses(prev => prev.filter(e => e.id !== id));
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Harcamalar</h2>
          <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>{filtered.length} işlem · {fmt(total)}</p>
        </div>
        <Btn onClick={openAdd}>+ Harcama Ekle</Btn>
      </div>

      {/* Filters */}
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 12, padding: 16, marginBottom: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <input placeholder="🔍 Ara..." value={filter.search} onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          style={{ flex: 1, minWidth: 150, padding: "8px 12px", background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0", fontSize: 13 }} />
        <input type="month" value={filter.month} onChange={e => setFilter(f => ({ ...f, month: e.target.value }))}
          style={{ padding: "8px 12px", background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0", fontSize: 13 }} />
        <select value={filter.cat} onChange={e => setFilter(f => ({ ...f, cat: e.target.value }))}
          style={{ padding: "8px 12px", background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0", fontSize: 13 }}>
          <option value="">Tüm Kategoriler</option>
          {allCats.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
        </select>
        <select value={filter.method} onChange={e => setFilter(f => ({ ...f, method: e.target.value }))}
          style={{ padding: "8px 12px", background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0", fontSize: 13 }}>
          <option value="">Tüm Yöntemler</option>
          {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#64748b" }}>
            <p style={{ fontSize: 40, margin: "0 0 8px" }}>📭</p>
            <p>Harcama bulunamadı</p>
          </div>
        ) : filtered.map(e => {
          const cat = getCat(e.category);
          return (
            <div key={e.id} style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${cat.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                {cat.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: "#e2e8f0", fontWeight: 500, margin: "0 0 3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.desc || cat.label}</p>
                <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>{e.date} · {cat.label} · {e.method}</p>
              </div>
              <span style={{ color: "#ef4444", fontWeight: 700, fontSize: 16, marginRight: 8 }}>-{fmt(e.amount)}</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => openEdit(e)} style={{ background: "#2d3748", border: "none", color: "#94a3b8", padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>✏️</button>
                <button onClick={() => del(e.id)} style={{ background: "#2d3748", border: "none", color: "#ef4444", padding: "6px 10px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <ExpenseModal
          initial={editItem}
          onClose={() => setModal(false)}
          onSave={save}
          allCats={allCats}
        />
      )}
    </div>
  );
}

function ExpenseModal({ initial, onClose, onSave, allCats }) {
  const [form, setForm] = useState({
    amount: initial?.amount || "",
    category: initial?.category || "yemek",
    date: initial?.date || new Date().toISOString().split("T")[0],
    desc: initial?.desc || "",
    method: initial?.method || "Kredi Kartı",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <Modal title={initial ? "Harcamayı Düzenle" : "Yeni Harcama"} onClose={onClose}>
      <Input label="Tutar (₺)" type="number" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)} />
      <Select label="Kategori" value={form.category} onChange={e => set("category", e.target.value)}>
        {allCats.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
      </Select>
      <Input label="Tarih" type="date" value={form.date} onChange={e => set("date", e.target.value)} />
      <Textarea label="Açıklama" placeholder="Harcama açıklaması..." value={form.desc} onChange={e => set("desc", e.target.value)} />
      <Select label="Ödeme Yöntemi" value={form.method} onChange={e => set("method", e.target.value)}>
        {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
      </Select>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>İptal</Btn>
        <Btn onClick={() => onSave({ ...form, amount: Number(form.amount) })} disabled={!form.amount || !form.date}>
          {initial ? "Güncelle" : "Ekle"}
        </Btn>
      </div>
    </Modal>
  );
}

// ─── SUBSCRIPTIONS ────────────────────────────────────────────────────────────
function Subscriptions({ subscriptions, setSubscriptions }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const total = subscriptions.filter(s => s.active).reduce((s, sub) => s + sub.amount, 0);

  function save(data) {
    if (editItem) setSubscriptions(prev => prev.map(s => s.id === editItem.id ? { ...editItem, ...data } : s));
    else setSubscriptions(prev => [...prev, { ...data, id: Date.now(), active: true }]);
    setModal(false);
  }

  function toggle(id) { setSubscriptions(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s)); }
  function del(id) { if (confirm("Aboneliği silmek istiyor musunuz?")) setSubscriptions(prev => prev.filter(s => s.id !== id)); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Abonelikler</h2>
          <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>Aylık toplam: <span style={{ color: "#8b5cf6", fontWeight: 700 }}>{fmt(total)}</span></p>
        </div>
        <Btn onClick={() => { setEditItem(null); setModal(true); }}>+ Abonelik Ekle</Btn>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {subscriptions.map(sub => (
          <div key={sub.id} style={{
            background: "#1a1f2e", border: `1px solid ${sub.active ? "#8b5cf650" : "#2d3748"}`,
            borderRadius: 16, padding: 20, opacity: sub.active ? 1 : 0.5
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 28 }}>{sub.icon || "📱"}</span>
                <div>
                  <p style={{ color: "#e2e8f0", fontWeight: 600, margin: 0 }}>{sub.name}</p>
                  <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>Her ayın {sub.day}. günü</p>
                </div>
              </div>
              <span style={{ color: "#8b5cf6", fontWeight: 700, fontSize: 18 }}>{fmt(sub.amount)}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => toggle(sub.id)} style={{ flex: 1, padding: "8px", background: sub.active ? "#16213e" : "#2d3748", border: `1px solid ${sub.active ? "#8b5cf6" : "#4a5568"}`, borderRadius: 8, color: sub.active ? "#8b5cf6" : "#64748b", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                {sub.active ? "✓ Aktif" : "Pasif"}
              </button>
              <button onClick={() => { setEditItem(sub); setModal(true); }} style={{ padding: "8px 12px", background: "#2d3748", border: "none", borderRadius: 8, color: "#94a3b8", cursor: "pointer" }}>✏️</button>
              <button onClick={() => del(sub.id)} style={{ padding: "8px 12px", background: "#2d3748", border: "none", borderRadius: 8, color: "#ef4444", cursor: "pointer" }}>🗑️</button>
            </div>
          </div>
        ))}
        {subscriptions.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px 0", color: "#64748b" }}>
            <p style={{ fontSize: 40, margin: "0 0 8px" }}>📭</p><p>Abonelik bulunamadı</p>
          </div>
        )}
      </div>
      {modal && (
        <Modal title={editItem ? "Aboneliği Düzenle" : "Yeni Abonelik"} onClose={() => setModal(false)}>
          <SubForm initial={editItem} onSave={save} onClose={() => setModal(false)} />
        </Modal>
      )}
    </div>
  );
}

function SubForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ name: initial?.name || "", amount: initial?.amount || "", day: initial?.day || 1, icon: initial?.icon || "📱" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <>
      <Input label="Abonelik Adı" placeholder="Netflix, Spotify..." value={form.name} onChange={e => set("name", e.target.value)} />
      <Input label="Aylık Ücret (₺)" type="number" value={form.amount} onChange={e => set("amount", e.target.value)} />
      <Input label="Ödeme Günü (1-31)" type="number" min={1} max={31} value={form.day} onChange={e => set("day", Number(e.target.value))} />
      <Input label="İkon (emoji)" value={form.icon} onChange={e => set("icon", e.target.value)} />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>İptal</Btn>
        <Btn onClick={() => onSave({ ...form, amount: Number(form.amount) })} disabled={!form.name || !form.amount}>{initial ? "Güncelle" : "Ekle"}</Btn>
      </div>
    </>
  );
}

// ─── BILLS ────────────────────────────────────────────────────────────────────
function Bills({ bills, setBills }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const today = new Date();
  const unpaidTotal = bills.filter(b => !b.paid).reduce((s, b) => s + b.amount, 0);

  function save(data) {
    if (editItem) setBills(prev => prev.map(b => b.id === editItem.id ? { ...editItem, ...data } : b));
    else setBills(prev => [...prev, { ...data, id: Date.now(), paid: false }]);
    setModal(false);
  }

  function togglePaid(id) { setBills(prev => prev.map(b => b.id === id ? { ...b, paid: !b.paid } : b)); }
  function del(id) { if (confirm("Faturayı silmek istiyor musunuz?")) setBills(prev => prev.filter(b => b.id !== id)); }

  const getDaysLeft = (dueDate) => {
    const diff = Math.ceil((new Date(dueDate) - today) / 86400000);
    return diff;
  };

  const sorted = [...bills].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Faturalar</h2>
          <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>Ödenmemiş: <span style={{ color: "#ef4444", fontWeight: 700 }}>{fmt(unpaidTotal)}</span></p>
        </div>
        <Btn onClick={() => { setEditItem(null); setModal(true); }}>+ Fatura Ekle</Btn>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map(b => {
          const daysLeft = getDaysLeft(b.dueDate);
          const isOverdue = daysLeft < 0 && !b.paid;
          const isUrgent = daysLeft >= 0 && daysLeft <= 3 && !b.paid;
          return (
            <div key={b.id} style={{
              background: "#1a1f2e",
              border: `1px solid ${isOverdue ? "#ef444460" : isUrgent ? "#f59e0b60" : "#2d3748"}`,
              borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <p style={{ color: b.paid ? "#64748b" : "#e2e8f0", fontWeight: 600, margin: 0, textDecoration: b.paid ? "line-through" : "none" }}>{b.name}</p>
                  {isOverdue && <span style={{ background: "#ef444420", color: "#ef4444", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>GECİKMİŞ</span>}
                  {isUrgent && <span style={{ background: "#f59e0b20", color: "#f59e0b", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>ACİL</span>}
                  {b.paid && <span style={{ background: "#22c55e20", color: "#22c55e", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>ÖDENDİ</span>}
                </div>
                <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>
                  Son ödeme: {b.dueDate}
                  {!b.paid && ` · ${daysLeft < 0 ? Math.abs(daysLeft) + " gün geçti" : daysLeft === 0 ? "Bugün!" : daysLeft + " gün kaldı"}`}
                  {b.note && ` · ${b.note}`}
                </p>
              </div>
              <span style={{ color: b.paid ? "#64748b" : "#ef4444", fontWeight: 700, fontSize: 16, marginRight: 8 }}>{fmt(b.amount)}</span>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <button onClick={() => togglePaid(b.id)} style={{ padding: "6px 12px", background: b.paid ? "#22c55e20" : "#2d3748", border: `1px solid ${b.paid ? "#22c55e" : "#4a5568"}`, borderRadius: 8, color: b.paid ? "#22c55e" : "#94a3b8", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
                  {b.paid ? "✓ Ödendi" : "Öde"}
                </button>
                <button onClick={() => { setEditItem(b); setModal(true); }} style={{ padding: "6px 10px", background: "#2d3748", border: "none", borderRadius: 8, color: "#94a3b8", cursor: "pointer" }}>✏️</button>
                <button onClick={() => del(b.id)} style={{ padding: "6px 10px", background: "#2d3748", border: "none", borderRadius: 8, color: "#ef4444", cursor: "pointer" }}>🗑️</button>
              </div>
            </div>
          );
        })}
        {bills.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#64748b" }}>
            <p style={{ fontSize: 40, margin: "0 0 8px" }}>📭</p><p>Fatura bulunamadı</p>
          </div>
        )}
      </div>
      {modal && (
        <Modal title={editItem ? "Faturayı Düzenle" : "Yeni Fatura"} onClose={() => setModal(false)}>
          <BillForm initial={editItem} onSave={save} onClose={() => setModal(false)} />
        </Modal>
      )}
    </div>
  );
}

function BillForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ name: initial?.name || "", amount: initial?.amount || "", dueDate: initial?.dueDate || new Date().toISOString().split("T")[0], note: initial?.note || "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <>
      <Input label="Fatura Adı" placeholder="Elektrik, Su..." value={form.name} onChange={e => set("name", e.target.value)} />
      <Input label="Tutar (₺)" type="number" value={form.amount} onChange={e => set("amount", e.target.value)} />
      <Input label="Son Ödeme Tarihi" type="date" value={form.dueDate} onChange={e => set("dueDate", e.target.value)} />
      <Textarea label="Not (opsiyonel)" value={form.note} onChange={e => set("note", e.target.value)} />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>İptal</Btn>
        <Btn onClick={() => onSave({ ...form, amount: Number(form.amount) })} disabled={!form.name || !form.amount}>{initial ? "Güncelle" : "Ekle"}</Btn>
      </div>
    </>
  );
}

// ─── BUDGET ───────────────────────────────────────────────────────────────────
function Budget({ expenses, budgets, setBudgets }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(budgets);
  const thisMonth = `${y}-${m}`;
  const monthExpenses = expenses.filter(e => e.date.startsWith(thisMonth));

  function save() { setBudgets(draft); setEditing(false); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: 0 }}>Bütçe Yönetimi</h2>
        {editing ? (
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="ghost" onClick={() => { setDraft(budgets); setEditing(false); }}>İptal</Btn>
            <Btn variant="success" onClick={save}>Kaydet</Btn>
          </div>
        ) : (
          <Btn onClick={() => setEditing(true)}>✏️ Düzenle</Btn>
        )}
      </div>

      {/* Total budget */}
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ color: "#e2e8f0", margin: 0 }}>Aylık Toplam Bütçe</h3>
          {editing ? (
            <input type="number" value={draft.total} onChange={e => setDraft(d => ({ ...d, total: Number(e.target.value) }))}
              style={{ width: 150, padding: "8px 12px", background: "#0f1318", border: "1px solid #6366f1", borderRadius: 8, color: "#e2e8f0", fontSize: 16, fontWeight: 700, textAlign: "right" }} />
          ) : (
            <span style={{ color: "#6366f1", fontSize: 28, fontWeight: 700 }}>{fmt(budgets.total)}</span>
          )}
        </div>
        {(() => {
          const spent = monthExpenses.reduce((s, e) => s + e.amount, 0);
          const pct = Math.min(100, (spent / budgets.total) * 100);
          return (
            <>
              <div style={{ height: 12, background: "#0f1318", borderRadius: 99, overflow: "hidden", marginBottom: 8 }}>
                <div style={{ height: "100%", width: `${pct}%`, background: pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : "#6366f1", borderRadius: 99, transition: "width 0.6s" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748b", fontSize: 13 }}>Harcanan: {fmt(spent)}</span>
                <span style={{ color: budgets.total - spent > 0 ? "#22c55e" : "#ef4444", fontSize: 13, fontWeight: 600 }}>Kalan: {fmt(budgets.total - spent)}</span>
              </div>
            </>
          );
        })()}
      </div>

      {/* Category budgets */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {CATEGORIES.map(cat => {
          const spent = monthExpenses.filter(e => e.category === cat.id).reduce((s, e) => s + e.amount, 0);
          const budget = editing ? draft.categories[cat.id] || 0 : budgets.categories[cat.id] || 0;
          const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
          return (
            <div key={cat.id} style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 22 }}>{cat.emoji}</span>
                  <span style={{ color: "#e2e8f0", fontWeight: 500 }}>{cat.label}</span>
                </div>
                {editing ? (
                  <input type="number" value={draft.categories[cat.id] || ""} placeholder="0"
                    onChange={e => setDraft(d => ({ ...d, categories: { ...d.categories, [cat.id]: Number(e.target.value) } }))}
                    style={{ width: 100, padding: "4px 8px", background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0", fontSize: 14, textAlign: "right" }} />
                ) : (
                  <span style={{ color: cat.color, fontWeight: 700 }}>{fmt(budget)}</span>
                )}
              </div>
              {budget > 0 && (
                <>
                  <div style={{ height: 6, background: "#0f1318", borderRadius: 99, overflow: "hidden", marginBottom: 6 }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: pct > 90 ? "#ef4444" : cat.color, borderRadius: 99 }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#64748b", fontSize: 11 }}>{fmt(spent)} harcandı</span>
                    <span style={{ color: pct > 100 ? "#ef4444" : "#64748b", fontSize: 11 }}>{pct.toFixed(0)}%</span>
                  </div>
                </>
              )}
              {budget === 0 && !editing && <p style={{ color: "#4a5568", fontSize: 12, margin: 0 }}>Bütçe belirlenmedi</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
function Analytics({ expenses }) {
  const thisMonth = `${y}-${m}`;
  const monthExpenses = expenses.filter(e => e.date.startsWith(thisMonth));
  const totalThisMonth = monthExpenses.reduce((s, e) => s + e.amount, 0);

  // Top categories
  const catMap = {};
  monthExpenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
  const topCats = Object.entries(catMap).map(([id, val]) => ({ id, label: getCat(id).label, emoji: getCat(id).emoji, color: getCat(id).color, value: val })).sort((a, b) => b.value - a.value);

  // Monthly data (12 months)
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(y, now.getMonth() - 11 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const total = expenses.filter(e => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
    return { month: MONTHS_TR[d.getMonth()], total, key };
  });

  const avgMonthly = monthlyData.reduce((s, m) => s + m.total, 0) / 12;

  // Weekly this month
  const weeklyData = [1, 2, 3, 4].map(w => ({
    week: `Hafta ${w}`,
    total: monthExpenses.filter(e => {
      const d = new Date(e.date).getDate();
      return d >= (w - 1) * 7 + 1 && d <= w * 7;
    }).reduce((s, e) => s + e.amount, 0)
  }));

  // Prev month comparison
  const prevM2 = String(now.getMonth()).padStart(2, "0") || "12";
  const prevY2 = now.getMonth() === 0 ? y - 1 : y;
  const prevTotal2 = expenses.filter(e => e.date.startsWith(`${prevY2}-${prevM2}`)).reduce((s, e) => s + e.amount, 0);
  const changePct = prevTotal2 > 0 ? ((totalThisMonth - prevTotal2) / prevTotal2 * 100).toFixed(1) : null;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Analizler</h2>
        <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>Harcama alışkanlıklarınızı inceleyin</p>
      </div>

      {/* Insights */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 24 }}>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 18 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 6px", fontWeight: 500 }}>BU AY TOPLAM</p>
          <p style={{ color: "#e2e8f0", fontSize: 26, fontWeight: 700, margin: "0 0 4px" }}>{fmt(totalThisMonth)}</p>
          {changePct && <p style={{ color: Number(changePct) > 0 ? "#ef4444" : "#22c55e", fontSize: 13, margin: 0 }}>
            {Number(changePct) > 0 ? "↑" : "↓"} Geçen aya göre %{Math.abs(changePct)} {Number(changePct) > 0 ? "daha fazla" : "daha az"}
          </p>}
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 18 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 6px", fontWeight: 500 }}>AYLIK ORTALAMA</p>
          <p style={{ color: "#e2e8f0", fontSize: 26, fontWeight: 700, margin: 0 }}>{fmt(avgMonthly)}</p>
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 18 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 6px", fontWeight: 500 }}>EN FAZLA KATEGORİ</p>
          <p style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 700, margin: "0 0 4px" }}>
            {topCats[0] ? `${topCats[0].emoji} ${topCats[0].label}` : "-"}
          </p>
          {topCats[0] && <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{fmt(topCats[0].value)}</p>}
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 18 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 6px", fontWeight: 500 }}>GÜNLÜK ORTALAMA</p>
          <p style={{ color: "#e2e8f0", fontSize: 26, fontWeight: 700, margin: 0 }}>{fmt(totalThisMonth / now.getDate())}</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: "#e2e8f0", fontSize: 15, fontWeight: 600, margin: "0 0 16px" }}>12 Aylık Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0" }} formatter={v => [fmt(v), "Harcama"]} />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: "#e2e8f0", fontSize: 15, fontWeight: 600, margin: "0 0 16px" }}>Bu Ay Haftalık Dağılım</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "#0f1318", border: "1px solid #2d3748", borderRadius: 8, color: "#e2e8f0" }} formatter={v => [fmt(v), "Harcama"]} />
              <Bar dataKey="total" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top categories */}
      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 16, padding: 24 }}>
        <h3 style={{ color: "#e2e8f0", fontSize: 15, fontWeight: 600, margin: "0 0 16px" }}>Bu Ay En Fazla Harcanan Kategoriler</h3>
        {topCats.length === 0 ? (
          <p style={{ color: "#64748b", textAlign: "center" }}>Veri yok</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {topCats.map((cat, i) => {
              const pct = totalThisMonth > 0 ? (cat.value / totalThisMonth) * 100 : 0;
              return (
                <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: "#64748b", fontSize: 12, width: 20, textAlign: "right" }}>#{i + 1}</span>
                  <span style={{ fontSize: 20 }}>{cat.emoji}</span>
                  <span style={{ color: "#e2e8f0", width: 100, fontSize: 14 }}>{cat.label}</span>
                  <div style={{ flex: 1, height: 8, background: "#0f1318", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: cat.color, borderRadius: 99 }} />
                  </div>
                  <span style={{ color: cat.color, fontWeight: 700, fontSize: 14, width: 100, textAlign: "right" }}>{fmt(cat.value)}</span>
                  <span style={{ color: "#64748b", fontSize: 12, width: 40, textAlign: "right" }}>%{pct.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── GOLD ─────────────────────────────────────────────────────────────────────
function Gold({ goldData, setGoldData }) {
  const [editing, setEditing] = useState(false);
  const [grams, setGrams] = useState(goldData.grams);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Simulate gold price fetch (real API would be integrated here)
  async function fetchGoldPrice() {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    // Simulated gram gold price in TRY (realistic approximate value)
    const base = 3250;
    const variation = Math.floor(Math.random() * 100) - 50;
    const price = base + variation;
    setGoldData(d => ({ ...d, price }));
    setLastUpdated(new Date().toLocaleTimeString("tr-TR"));
    setLoading(false);
  }

  function saveGrams() { setGoldData(d => ({ ...d, grams: Number(grams) })); setEditing(false); }

  const totalValue = goldData.grams * goldData.price;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: "0 0 4px" }}>Altın Takibi</h2>
        <p style={{ color: "#64748b", margin: 0, fontSize: 14 }}>Gram altın varlık yönetimi</p>
      </div>

      {/* Main gold card */}
      <div style={{ background: "linear-gradient(135deg, #1a1508, #2d2000)", border: "1px solid #f59e0b40", borderRadius: 20, padding: 32, marginBottom: 20, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, background: "#f59e0b10", borderRadius: "50%" }} />
        <div style={{ position: "absolute", top: 20, right: 20, fontSize: 60, opacity: 0.15 }}>🥇</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <p style={{ color: "#d97706", fontSize: 13, fontWeight: 600, margin: "0 0 8px", letterSpacing: 1, textTransform: "uppercase" }}>Altın Portföyünüz</p>
            {editing ? (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input type="number" value={grams} onChange={e => setGrams(e.target.value)} step="0.01"
                  style={{ width: 120, padding: "8px 12px", background: "#0f1318", border: "1px solid #f59e0b", borderRadius: 8, color: "#e2e8f0", fontSize: 20, fontWeight: 700 }} />
                <span style={{ color: "#f59e0b", fontSize: 18 }}>gram</span>
                <Btn onClick={saveGrams} style={{ padding: "8px 16px" }}>✓</Btn>
                <Btn variant="ghost" onClick={() => setEditing(false)} style={{ padding: "8px 16px" }}>✗</Btn>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <p style={{ color: "#f59e0b", fontSize: 52, fontWeight: 800, margin: "0 0 4px", letterSpacing: "-2px" }}>{fmtNum(goldData.grams)}</p>
                <span style={{ color: "#d97706", fontSize: 24, fontWeight: 600 }}>gram</span>
              </div>
            )}
            <p style={{ color: "#92400e", fontSize: 14, margin: "0 0 16px" }}>Toplam TL Değeri</p>
            <p style={{ color: "#fbbf24", fontSize: 32, fontWeight: 700, margin: 0, letterSpacing: "-1px" }}>{fmt(totalValue)}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
          <button onClick={() => setEditing(true)} style={{ padding: "10px 20px", background: "#f59e0b20", border: "1px solid #f59e0b", borderRadius: 10, color: "#f59e0b", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
            ✏️ Gram Güncelle
          </button>
          <button onClick={fetchGoldPrice} disabled={loading} style={{ padding: "10px 20px", background: "#f59e0b", border: "none", borderRadius: 10, color: "#0f0800", cursor: loading ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 14, opacity: loading ? 0.7 : 1 }}>
            {loading ? "⏳ Güncelleniyor..." : "🔄 Fiyat Güncelle"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 8px", fontWeight: 500 }}>GRAM ALTIN FİYATI</p>
          <p style={{ color: "#f59e0b", fontSize: 26, fontWeight: 700, margin: "0 0 4px" }}>{fmt(goldData.price)}</p>
          {lastUpdated && <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>Son güncelleme: {lastUpdated}</p>}
          {!lastUpdated && <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>Simüle edilmiş fiyat</p>}
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 8px", fontWeight: 500 }}>TOPLAM GRAM</p>
          <p style={{ color: "#e2e8f0", fontSize: 26, fontWeight: 700, margin: 0 }}>{fmtNum(goldData.grams)} gr</p>
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 8px", fontWeight: 500 }}>TOPLAM DEĞER (TL)</p>
          <p style={{ color: "#22c55e", fontSize: 26, fontWeight: 700, margin: 0 }}>{fmt(totalValue)}</p>
        </div>
        <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 8px", fontWeight: 500 }}>GR = 1 KG DEĞER</p>
          <p style={{ color: "#e2e8f0", fontSize: 26, fontWeight: 700, margin: 0 }}>{fmt(goldData.price * 1000)}</p>
        </div>
      </div>

      <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 14, padding: 20, marginTop: 16 }}>
        <p style={{ color: "#64748b", fontSize: 13, margin: 0, lineHeight: 1.6 }}>
          ⚠️ <strong style={{ color: "#e2e8f0" }}>Not:</strong> Bu uygulamada gösterilen altın fiyatı simüle edilmiş bir değerdir.
          Gerçek uygulamada <strong style={{ color: "#f59e0b" }}>Collect API, BigPara API</strong> veya resmi kaynaklara bağlanarak
          anlık fiyat çekilebilir. "Fiyat Güncelle" butonuna basarak yeni bir simüle değer alabilirsiniz.
        </p>
      </div>
    </div>
  );
}

// ─── CATEGORIES PAGE ──────────────────────────────────────────────────────────
function CategoriesPage({ customCategories, setCustomCategories }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ label: "", emoji: "📦", color: "#6366f1" });

  function save() {
    if (!form.label.trim()) return;
    setCustomCategories(prev => [...prev, { ...form, id: `custom_${Date.now()}` }]);
    setForm({ label: "", emoji: "📦", color: "#6366f1" });
    setModal(false);
  }

  function del(id) { setCustomCategories(prev => prev.filter(c => c.id !== id)); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700, margin: 0 }}>Kategoriler</h2>
        <Btn onClick={() => setModal(true)}>+ Kategori Ekle</Btn>
      </div>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ color: "#64748b", fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 12px" }}>Varsayılan Kategoriler</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
          {CATEGORIES.map(cat => (
            <div key={cat.id} style={{ background: "#1a1f2e", border: `1px solid ${cat.color}30`, borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>{cat.emoji}</span>
              <div>
                <p style={{ color: "#e2e8f0", fontWeight: 500, margin: 0, fontSize: 14 }}>{cat.label}</p>
                <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Varsayılan</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {customCategories.length > 0 && (
        <div>
          <h3 style={{ color: "#64748b", fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 12px" }}>Özel Kategoriler</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
            {customCategories.map(cat => (
              <div key={cat.id} style={{ background: "#1a1f2e", border: `1px solid ${cat.color}30`, borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
                <span style={{ fontSize: 22 }}>{cat.emoji}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#e2e8f0", fontWeight: 500, margin: 0, fontSize: 14 }}>{cat.label}</p>
                  <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Özel</p>
                </div>
                <button onClick={() => del(cat.id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: "2px 4px", fontSize: 16 }}>×</button>
              </div>
            ))}
          </div>
        </div>
      )}
      {modal && (
        <Modal title="Yeni Kategori" onClose={() => setModal(false)}>
          <Input label="Kategori Adı" placeholder="Örn: Evcil Hayvan" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
          <Input label="Emoji" placeholder="📦" value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} />
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", color: "#94a3b8", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>Renk</label>
            <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
              style={{ width: 50, height: 40, border: "none", borderRadius: 8, cursor: "pointer", background: "none" }} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>İptal</Btn>
            <Btn onClick={save} disabled={!form.label.trim()}>Ekle</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "expenses", label: "Harcamalar", icon: "💸" },
  { id: "subscriptions", label: "Abonelikler", icon: "📱" },
  { id: "bills", label: "Faturalar", icon: "⚡" },
  { id: "budget", label: "Bütçe", icon: "🎯" },
  { id: "analytics", label: "Analizler", icon: "📈" },
  { id: "gold", label: "Altın", icon: "🥇" },
  { id: "categories", label: "Kategoriler", icon: "🏷️" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [subscriptions, setSubscriptions] = useState(INITIAL_SUBSCRIPTIONS);
  const [bills, setBills] = useState(INITIAL_BILLS);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [goldData, setGoldData] = useState({ grams: 15.5, price: 3280 });
  const [customCategories, setCustomCategories] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allCategories = [...CATEGORIES, ...customCategories];

  const upcomingBillsCount = bills.filter(b => {
    if (b.paid) return false;
    const diff = (new Date(b.dueDate) - new Date()) / 86400000;
    return diff >= 0 && diff <= 7;
  }).length;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0f1318", fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif", color: "#e2e8f0" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 240 : 72, background: "#141920", borderRight: "1px solid #2d3748",
        display: "flex", flexDirection: "column", transition: "width 0.3s", flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflow: "hidden"
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 16px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #2d3748" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>💰</div>
          {sidebarOpen && <div>
            <p style={{ color: "#e2e8f0", fontWeight: 800, margin: 0, fontSize: 16 }}>FinansPanel</p>
            <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>Kişisel Finans</p>
          </div>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              display: "flex", alignItems: "center", gap: 12, width: "100%",
              padding: sidebarOpen ? "11px 14px" : "11px", marginBottom: 4, borderRadius: 10, border: "none", cursor: "pointer",
              background: page === item.id ? "linear-gradient(135deg, #6366f120, #8b5cf610)" : "transparent",
              borderLeft: page === item.id ? "3px solid #6366f1" : "3px solid transparent",
              color: page === item.id ? "#818cf8" : "#64748b", fontWeight: page === item.id ? 600 : 400,
              fontSize: 14, textAlign: "left", transition: "all 0.2s", whiteSpace: "nowrap", overflow: "hidden",
              position: "relative"
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
              {item.id === "bills" && upcomingBillsCount > 0 && (
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "#ef4444", color: "#fff", borderRadius: "99px", padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>
                  {upcomingBillsCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Toggle */}
        <button onClick={() => setSidebarOpen(s => !s)} style={{ margin: "12px 10px", padding: "10px", background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 10, color: "#64748b", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Topbar */}
        <div style={{ background: "#141920", borderBottom: "1px solid #2d3748", padding: "16px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10 }}>
          <div>
            <h1 style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 18, margin: 0 }}>
              {NAV_ITEMS.find(n => n.id === page)?.icon} {NAV_ITEMS.find(n => n.id === page)?.label}
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 10, padding: "6px 14px", fontSize: 13, color: "#64748b" }}>
              📅 {new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
            </div>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>K</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: 28, overflowY: "auto", maxWidth: 1200, width: "100%" }}>
          {page === "dashboard" && <Dashboard expenses={expenses} subscriptions={subscriptions} bills={bills} budgets={budgets} goldData={goldData} categories={allCategories} />}
          {page === "expenses" && <Expenses expenses={expenses} setExpenses={setExpenses} customCategories={customCategories} />}
          {page === "subscriptions" && <Subscriptions subscriptions={subscriptions} setSubscriptions={setSubscriptions} />}
          {page === "bills" && <Bills bills={bills} setBills={setBills} />}
          {page === "budget" && <Budget expenses={expenses} budgets={budgets} setBudgets={setBudgets} />}
          {page === "analytics" && <Analytics expenses={expenses} />}
          {page === "gold" && <Gold goldData={goldData} setGoldData={setGoldData} />}
          {page === "categories" && <CategoriesPage customCategories={customCategories} setCustomCategories={setCustomCategories} />}
        </div>
      </div>
    </div>
  );
}
