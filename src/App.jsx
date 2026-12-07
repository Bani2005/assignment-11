import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Monthly chart data
const salesData = [
  { month: "Jan", revenue: 12000, sales: 8000 },
  { month: "Feb", revenue: 18000, sales: 12000 },
  { month: "Mar", revenue: 15000, sales: 10000 },
  { month: "Apr", revenue: 25000, sales: 18000 },
  { month: "May", revenue: 22000, sales: 16000 },
  { month: "Jun", revenue: 32000, sales: 25000 },
  { month: "Jul", revenue: 28000, sales: 21000 }
];

const COLORS = {
  Completed: "#2563eb",
  Processing: "#06b6d4",
  Pending: "#f59e0b",
  Cancelled: "#ef4444"
};

const initialOrders = [
  { id: "ORD001", customer: "Rahul Sharma", category: "Electronics", date: "2026-12-01", amount: 12500, status: "Completed" },
  { id: "ORD002", customer: "Priya Das", category: "Fashion", date: "2026-12-02", amount: 3500, status: "Processing" },
  { id: "ORD003", customer: "Amit Roy", category: "Grocery", date: "2026-12-03", amount: 1800, status: "Pending" },
  { id: "ORD004", customer: "Sneha Paul", category: "Beauty", date: "2026-12-04", amount: 2200, status: "Cancelled" },
  { id: "ORD005", customer: "Arjun Sen", category: "Electronics", date: "2026-12-05", amount: 15000, status: "Completed" },
  { id: "ORD006", customer: "Riya Ghosh", category: "Fashion", date: "2026-12-06", amount: 4200, status: "Processing" }
];

const money = (amount) =>
  "₹" + Number(amount).toLocaleString("en-IN");

function App() {
  // Load saved orders
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem("dashflow_orders");
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const [newOrder, setNewOrder] = useState({
    customer: "",
    category: "Electronics",
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    status: "Pending"
  });

  // Save orders automatically
  useEffect(() => {
    localStorage.setItem("dashflow_orders", JSON.stringify(orders));
  }, [orders]);

  // Dashboard calculations
  const totalRevenue = orders
    .filter(order => order.status !== "Cancelled")
    .reduce((sum, order) => sum + Number(order.amount), 0);

  const completedOrders = orders.filter(
    order => order.status === "Completed"
  ).length;

  const totalCustomers = new Set(
    orders.map(order => order.customer.trim().toLowerCase())
  ).size;

  const orderData = ["Completed", "Processing", "Pending", "Cancelled"]
    .map(name => ({
      name,
      value: orders.filter(order => order.status === name).length
    }))
    .filter(item => item.value > 0);

  // Search and filters
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const searchMatch =
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.id.toLowerCase().includes(search.toLowerCase());

      const categoryMatch =
        category === "All" || order.category === category;

      const statusMatch =
        status === "All" || order.status === status;

      const startMatch =
        !startDate || order.date >= startDate;

      const endMatch =
        !endDate || order.date <= endDate;

      return (
        searchMatch &&
        categoryMatch &&
        statusMatch &&
        startMatch &&
        endMatch
      );
    });
  }, [orders, search, category, status, startDate, endDate]);

  // Add new order
  const handleAddOrder = (e) => {
    e.preventDefault();

    const order = {
      ...newOrder,
      id: "ORD" + Date.now().toString().slice(-7),
      amount: Number(newOrder.amount)
    };

    setOrders(previous => [order, ...previous]);

    setNewOrder({
      customer: "",
      category: "Electronics",
      date: new Date().toISOString().slice(0, 10),
      amount: "",
      status: "Pending"
    });

    setShowForm(false);
    setMessage("New order added successfully!");

    setTimeout(() => setMessage(""), 3000);
  };

  // Delete order
  const deleteOrder = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (confirmDelete) {
      setOrders(previous =>
        previous.filter(order => order.id !== id)
      );

      setMessage("Order deleted successfully!");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // Update status
  const updateStatus = (id, newStatus) => {
    setOrders(previous =>
      previous.map(order =>
        order.id === id
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setStatus("All");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>DashFlow</h2>

        <nav>
          <a className="active" href="#dashboard">▦ Dashboard</a>
          <a href="#analytics">▤ Analytics</a>
          <a href="#orders">▣ Orders</a>
          <a href="#customers">♙ Customers</a>
          <a href="#settings">⚙ Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <small>Administrator</small>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        {/* Header */}
        <header className="topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="profile">
            <span>●</span> Admin
          </div>
        </header>

        {/* Notification */}
        {message && (
          <div className="success-message">
            ✓ {message}
          </div>
        )}

        {/* Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <p>Total Revenue</p>
              <span className="stat-icon blue">₹</span>
            </div>
            <h2>{money(totalRevenue)}</h2>
            <span>Revenue excluding cancelled orders</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <p>Total Sales</p>
              <span className="stat-icon cyan">↗</span>
            </div>
            <h2>{completedOrders}</h2>
            <span>Completed orders</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <p>Total Orders</p>
              <span className="stat-icon orange">▣</span>
            </div>
            <h2>{orders.length}</h2>
            <span>All registered orders</span>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <p>Total Customers</p>
              <span className="stat-icon purple">♙</span>
            </div>
            <h2>{totalCustomers}</h2>
            <span>Unique customers</span>
          </div>

        </section>

        {/* Charts */}
        <section className="chart-section" id="analytics">

          <div className="chart-card">
            <h3>Revenue & Sales Trend</h3>

            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                  activeDot={{ r: 7 }}
                />

                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Order Status</h3>

            {orderData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={orderData}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    nameKey="name"
                    label
                  >
                    {orderData.map(item => (
                      <Cell
                        key={item.name}
                        fill={COLORS[item.name]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="empty-chart">No order data available</p>
            )}
          </div>

        </section>

        {/* Orders Section */}
        <section className="orders-section" id="orders">

          <div className="orders-heading">
            <div>
              <h3>Recent Orders</h3>
              <p>Manage and monitor your latest orders</p>
            </div>

            <div className="order-actions">
              <span className="order-count">
                {filteredOrders.length} Orders
              </span>

              <button
                className="add-btn"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? "✕ Close" : "+ Add New Order"}
              </button>
            </div>
          </div>

          {/* Add Order Form */}
          {showForm && (
            <form className="add-order-form" onSubmit={handleAddOrder}>
              <h3>Add New Order</h3>

              <div className="form-grid">

                <div className="filter-group">
                  <label>Customer Name</label>
                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={newOrder.customer}
                    onChange={e =>
                      setNewOrder({
                        ...newOrder,
                        customer: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="filter-group">
                  <label>Category</label>
                  <select
                    value={newOrder.category}
                    onChange={e =>
                      setNewOrder({
                        ...newOrder,
                        category: e.target.value
                      })
                    }
                  >
                    <option>Electronics</option>
                    <option>Fashion</option>
                    <option>Grocery</option>
                    <option>Beauty</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label>Order Date</label>
                  <input
                    type="date"
                    value={newOrder.date}
                    onChange={e =>
                      setNewOrder({
                        ...newOrder,
                        date: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="filter-group">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Enter amount"
                    value={newOrder.amount}
                    onChange={e =>
                      setNewOrder({
                        ...newOrder,
                        amount: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="filter-group">
                  <label>Order Status</label>
                  <select
                    value={newOrder.status}
                    onChange={e =>
                      setNewOrder({
                        ...newOrder,
                        status: e.target.value
                      })
                    }
                  >
                    <option>Pending</option>
                    <option>Processing</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                  </select>
                </div>

              </div>

              <button type="submit" className="add-btn">
                Save Order
              </button>
            </form>
          )}

          {/* Search and Filters */}
          <div className="filters">

            <div className="filter-group search-group">
              <label>Search Orders</label>
              <input
                type="text"
                placeholder="Search customer or order ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label>Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Grocery</option>
                <option>Beauty</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option>Completed</option>
                <option>Processing</option>
                <option>Pending</option>
                <option>Cancelled</option>
              </select>
            </div>

            <button
              className="reset-btn"
              onClick={resetFilters}
            >
              Reset
            </button>

          </div>

          {/* Orders Table */}
          <div className="table-container">
            <table className="orders-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map(order => (
                    <tr key={order.id}>
                      <td className="order-id">#{order.id}</td>
                      <td>{order.customer}</td>
                      <td>{order.category}</td>
                      <td>{order.date}</td>
                      <td className="amount-cell">
                        {money(order.amount)}
                      </td>

                      <td>
                        <select
                          className={`status-select ${order.status.toLowerCase()}`}
                          value={order.status}
                          onChange={e =>
                            updateStatus(order.id, e.target.value)
                          }
                        >
                          <option>Completed</option>
                          <option>Processing</option>
                          <option>Pending</option>
                          <option>Cancelled</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => deleteOrder(order.id)}
                          title="Delete order"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="no-orders">
                      No orders found. Try changing your filters.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <p className="table-footer">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>

        </section>

        <footer className="footer" id="settings">
          © 2026 DashFlow Admin Dashboard. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default App;