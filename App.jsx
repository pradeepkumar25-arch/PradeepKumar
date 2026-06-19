import { useState, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const CATEGORIES = ["Food", "Transport", "Shopping", "Health", "Entertainment", "Bills", "Other"];

const CATEGORY_COLORS = {
  Food: "#F97316",
  Transport: "#3B82F6",
  Shopping: "#A855F7",
  Health: "#22C55E",
  Entertainment: "#EAB308",
  Bills: "#EF4444",
  Other: "#94A3B8",
};

const INITIAL_EXPENSES = [
  { id: 1, date: "2025-06-01", category: "Food", amount: 320, note: "Groceries" },
  { id: 2, date: "2025-06-01", category: "Transport", amount: 80, note: "Auto" },
  { id: 3, date: "2025-06-02", category: "Bills", amount: 1200, note: "Electricity" },
  { id: 4, date: "2025-06-03", category: "Food", amount: 180, note: "Lunch" },
  { id: 5, date: "2025-06-04", category: "Entertainment", amount: 500, note: "Movie" },
  { id: 6, date: "2025-06-05", category: "Health", amount: 750, note: "Pharmacy" },
  { id: 7, date: "2025-06-06", category: "Shopping", amount: 2400, note: "Clothes" },
  { id: 8, date: "2025-06-07", category: "Food", amount: 420, note: "Dinner out" },
  { id: 9, date: "2025-06-08", category: "Transport", amount: 150, note: "Cab" },
  { id: 10, date: "2025-06-09", category: "Bills", amount: 899, note: "Internet" },
  { id: 11, date: "2025-06-10", category: "Food", amount: 260, note: "Breakfast" },
  { id: 12, date: "2025-06-11", category: "Health", amount: 300, note: "Vitamins" },
  { id: 13, date: "2025-06-12", category: "Entertainment", amount: 350, note: "OTT" },
  { id: 14, date: "2025-06-13", category: "Shopping", amount: 1100, note: "Books" },
  { id: 15, date: "2025-06-14", category: "Food", amount: 390, note: "Groceries" },
];

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const TABS = ["Overview", "Trends", "Category", "Transactions"];

export default function App() {
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [activeTab, setActiveTab] = useState("Overview");
  const [filterCat, setFilterCat] = useState("All");
  const [form, setForm] = useState({ date: "", category: "Food", amount: "", note: "" });
  const [showForm, setShowForm] = useState(false);
  const [nextId, setNextId] = useState(100);

  // ── derived stats ──────────────────────────────────────────────
  const filtered = useMemo(
    () => (filterCat === "All" ? expenses : expenses.filter((e) => e.category === filterCat)),
    [expenses, filterCat]
  );

  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const avg = useMemo(() => (filtered.length ? total / filtered.length : 0), [total, filtered]);
  const maxExpense = useMemo(
    () => filtered.reduce((m, e) => (e.amount > m.amount ? e : m), filtered[0] || { amount: 0 }),
    [filtered]
  );

  const byCategory = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const byDay = useMemo(() => {
    const map = {};
    filtered.forEach((e) => {
      const d = e.date.slice(8);
      map[d] = (map[d] || 0) + e.amount;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, amount]) => ({ day: `Jun ${parseInt(day)}`, amount }));
  }, [filtered]);

  // ── add expense ────────────────────────────────────────────────
  const handleAdd = () => {
    if (!form.date || !form.amount) return;
    setExpenses((prev) => [
      ...prev,
      { id: nextId, date: form.date, category: form.category, amount: parseFloat(form.amount), note: form.note },
    ]);
    setNextId((n) => n + 1);
    setForm({ date: "", category: "Food", amount: "", note: "" });
    setShowForm(false);
  };

  const handleDelete = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  // ── custom tooltip ─────────────────────────────────────────────
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px" }}>
          <p style={{ color: "#94A3B8", fontSize: 12, marginBottom: 4 }}>{label}</p>
          <p style={{ color: "#F1F5F9", fontWeight: 700 }}>{fmt(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  // ── styles ─────────────────────────────────────────────────────
  const s = {
    app: { fontFamily: "'Inter', sans-serif", background: "#0F172A", minHeight: "100vh", color: "#F1F5F9", padding: "0 0 40px" },
    header: { background: "linear-gradient(135deg,#1E293B 0%,#0F172A 100%)", padding: "28px 32px 0", borderBottom: "1px solid #1E293B" },
    headerTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
    title: { fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", color: "#F1F5F9" },
    titleAccent: { color: "#F97316" },
    addBtn: { background: "#F97316", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
    tabs: { display: "flex", gap: 4 },
    tab: (active) => ({
      padding: "10px 20px", border: "none", background: "none", color: active ? "#F97316" : "#64748B",
      fontWeight: active ? 700 : 500, cursor: "pointer", borderBottom: active ? "2px solid #F97316" : "2px solid transparent",
      fontSize: 14, transition: "all .15s",
    }),
    body: { padding: "28px 32px" },
    statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 28 },
    card: { background: "#1E293B", borderRadius: 14, padding: "20px 24px", border: "1px solid #334155" },
    cardLabel: { fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 },
    cardValue: { fontSize: 26, fontWeight: 800, color: "#F1F5F9" },
    cardSub: { fontSize: 12, color: "#94A3B8", marginTop: 4 },
    chartCard: { background: "#1E293B", borderRadius: 14, padding: "20px 24px", border: "1px solid #334155", marginBottom: 20 },
    chartTitle: { fontSize: 14, fontWeight: 700, color: "#CBD5E1", marginBottom: 20 },
    filterRow: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 },
    filterBtn: (active) => ({
      padding: "6px 14px", borderRadius: 20, border: "1px solid", fontSize: 12, fontWeight: 600, cursor: "pointer",
      background: active ? "#F97316" : "transparent",
      color: active ? "#fff" : "#64748B",
      borderColor: active ? "#F97316" : "#334155",
    }),
    table: { width: "100%", borderCollapse: "collapse" },
    th: { textAlign: "left", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, padding: "10px 16px", borderBottom: "1px solid #1E293B" },
    tr: (i) => ({ background: i % 2 === 0 ? "transparent" : "#0F172A" }),
    td: { padding: "12px 16px", fontSize: 14, color: "#CBD5E1" },
    catBadge: (cat) => ({
      display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
      background: CATEGORY_COLORS[cat] + "22", color: CATEGORY_COLORS[cat],
    }),
    delBtn: { background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: 16, padding: "0 4px" },
    modal: { position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 99 },
    modalCard: { background: "#1E293B", borderRadius: 16, padding: 32, width: 380, border: "1px solid #334155" },
    input: { width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px", color: "#F1F5F9", fontSize: 14, marginBottom: 14, boxSizing: "border-box" },
    select: { width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px", color: "#F1F5F9", fontSize: 14, marginBottom: 14, boxSizing: "border-box" },
    formBtns: { display: "flex", gap: 10, marginTop: 4 },
    saveBtn: { flex: 1, background: "#F97316", color: "#fff", border: "none", borderRadius: 10, padding: "11px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
    cancelBtn: { flex: 1, background: "#334155", color: "#94A3B8", border: "none", borderRadius: 10, padding: "11px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
    twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
  };

  // ── render ─────────────────────────────────────────────────────
  return (
    <div style={s.app}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerTop}>
          <div>
            <div style={s.title}>Daily <span style={s.titleAccent}>Expenses</span> Dashboard</div>
            <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>June 2025 · Personal Finance Tracker</div>
          </div>
          <button style={s.addBtn} onClick={() => setShowForm(true)}>+ Add Expense</button>
        </div>
        <div style={s.tabs}>
          {TABS.map((t) => (
            <button key={t} style={s.tab(activeTab === t)} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div style={s.body}>

        {/* ── OVERVIEW ── */}
        {activeTab === "Overview" && (
          <>
            <div style={s.statsGrid}>
              {[
                { label: "Total Spent", value: fmt(total), sub: `${expenses.length} transactions` },
                { label: "Daily Average", value: fmt(avg), sub: "Per transaction avg" },
                { label: "Biggest Expense", value: fmt(maxExpense?.amount || 0), sub: maxExpense?.note || "—" },
                { label: "Top Category", value: byCategory[0]?.name || "—", sub: fmt(byCategory[0]?.value || 0) },
              ].map((c) => (
                <div key={c.label} style={s.card}>
                  <div style={s.cardLabel}>{c.label}</div>
                  <div style={s.cardValue}>{c.value}</div>
                  <div style={s.cardSub}>{c.sub}</div>
                </div>
              ))}
            </div>

            <div style={s.twoCol}>
              <div style={s.chartCard}>
                <div style={s.chartTitle}>Spending by Category</div>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={byCategory} cx="50%" cy="50%" innerRadius={55} outerRadius={95} dataKey="value" paddingAngle={3}>
                      {byCategory.map((entry) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: "#94A3B8", fontSize: 12 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={s.chartCard}>
                <div style={s.chartTitle}>Daily Spending</div>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={byDay} barSize={18}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="amount" fill="#F97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* ── TRENDS ── */}
        {activeTab === "Trends" && (
          <div style={s.chartCard}>
            <div style={s.chartTitle}>Spending Trend Over Days</div>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={byDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="amount" stroke="#F97316" strokeWidth={2.5} dot={{ fill: "#F97316", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* ── CATEGORY ── */}
        {activeTab === "Category" && (
          <div style={s.chartCard}>
            <div style={s.chartTitle}>Category Breakdown</div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={byCategory} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                <XAxis type="number" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <YAxis type="category" dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {byCategory.map((entry) => (
                    <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* ── TRANSACTIONS ── */}
        {activeTab === "Transactions" && (
          <>
            <div style={s.filterRow}>
              {["All", ...CATEGORIES].map((c) => (
                <button key={c} style={s.filterBtn(filterCat === c)} onClick={() => setFilterCat(c)}>{c}</button>
              ))}
            </div>
            <div style={{ ...s.chartCard, padding: 0, overflow: "hidden" }}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {["Date", "Category", "Note", "Amount", ""].map((h) => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...filtered].reverse().map((e, i) => (
                    <tr key={e.id} style={s.tr(i)}>
                      <td style={s.td}>{new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                      <td style={s.td}><span style={s.catBadge(e.category)}>{e.category}</span></td>
                      <td style={s.td}>{e.note || "—"}</td>
                      <td style={{ ...s.td, fontWeight: 700, color: "#F97316" }}>{fmt(e.amount)}</td>
                      <td style={s.td}><button style={s.delBtn} onClick={() => handleDelete(e.id)}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "#64748B", fontSize: 14 }}>No transactions found.</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── ADD FORM MODAL ── */}
      {showForm && (
        <div style={s.modal} onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modalCard}>
            <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 20, color: "#F1F5F9" }}>New Expense</div>
            <input style={s.input} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <select style={s.select} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input style={s.input} type="number" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <input style={s.input} placeholder="Note (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            <div style={s.formBtns}>
              <button style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
              <button style={s.saveBtn} onClick={handleAdd}>Save Expense</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
