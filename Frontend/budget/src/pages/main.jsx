import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Main() {
  // State for budget entries
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("earning");
  const [search, setSearch] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editSpend, setEditSpend] = useState(false); // Track editing a spent entry
  const [editEarning, setEditEarning] = useState(false);
  const [month, setMonth] = useState("");
  const [totals, setTotals] = useState({
    total_earning: 0,
    total_spending: 0,
    total_remaining: 0,
  });
  const [editId, setEditId] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  // Fetch all budget entries from /api/search
  const fetchEntries = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/search", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.data.success) {
        setEntries(res.data.data);
        setSearch(res.data.data);
        console.log(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching entries", err);
    }
  };

  // Fetch the current month from backend
  const fetchMonth = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/month", {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      if (res.data && res.data.success) {
        setMonth(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching month", err);
    }
  };

  useEffect(() => {
    fetchMonth();
  }, []);

  // Fetch totals
  const fetchTotals = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/totalsearch", {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      setTotals({
        total_earning: res.data.total_earning || 0,
        total_spending: res.data.total_spending || 0,
        total_remaining: res.data.total_remaining || 0,
      });
    } catch (err) {
      console.error("Error fetching totals", err);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchEntries();
    fetchTotals();
  }, []);

  // Add or update budget entry
  const handleAdd = async () => {
    if (!title || !amount) return;
    try {
      const token = localStorage.getItem("token");
      let earning = 0,
        spending = 0;
      if (type === "earning") {
        earning = parseFloat(amount);
      } else {
        spending = parseFloat(amount);
      }
      const payload = {
        title,
        earning,
        spending,
        remaining: earning - spending,
      };

      if (editId) {
        // Update existing entry
        await axios.put(`http://127.0.0.1:8000/api/budget/${editId}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setEditId("");
        setEditSpend(false);
        setEditEarning(false);
      } else {
        // Add new entry
        await axios.post("http://127.0.0.1:8000/api/budget", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      setTitle("");
      setAmount("");
      setType("earning");
      setEditSpend(false);
      setEditEarning(false);
      fetchEntries();
      fetchTotals();
    } catch (err) {
      console.error("Error saving entry", err);
    }
  };

  // Delete budget entry
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/budget/${id}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      fetchEntries();
      fetchTotals();
    } catch (err) {
      console.error("Error deleting entry", err);
    }
  };

  // Populate input fields for editing
  const handleEdit = (id) => {
    const entry = search.find((entry) => entry.id === id);
    if (entry) {
      setEditId(id);
      setTitle(entry.title);
      setAmount(entry.earning > 0 ? entry.earning : entry.spending);
      setType(entry.earning > 0 ? "earning" : "spent");
      setEditSpend(entry.spending > 0);
      setEditEarning(entry.earning > 0);
    }
  };

  // Search handler
  const handleSearch = (query) => {
    setSearchQuery(query);
    if (!query) {
      setSearch(entries);
      return;
    }
    const filtered = entries.filter((entry) =>
      entry.title.toLowerCase().includes(query.toLowerCase())
    );
    setSearch(filtered);
  };

  const months = async () => {
    const res = await axios.get("http://127.0.0.1:8000/api/month", {
      headers: {
        Authorization: `Bearer ${token}`,
        method: "put",
      },
      body: JSON.stringify({ month }),
    });
    if (res.data.success) {
      setMonth(res.data.data);
    }
  };

  // Derived values for UI
  const earningEntries = search.filter((entry) => (entry.earning || 0) > 0);
  const spentEntries = search.filter((entry) => (entry.spending || 0) > 0);
  const totalEarning = totals.total_earning;
  const totalSpent = totals.total_spending;
  const remaining = totals.total_remaining;

  return (
    <>
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-3xl shadow-lg p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800">Budgety</h1>
            {/* Month Selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="month" className="font-medium text-gray-700">
                Month:
              </label>
              <select
                id="month"
                value={month}
                onChange={async (e) => {
                  const newMonth = e.target.value;
                  setMonth(newMonth);
                  try {
                    // Update month in backend
                    await axios.put(
                      "http://127.0.0.1:8000/api/month",
                      { month: newMonth },
                      {
                        headers: {
                          Authorization: `Bearer ${token}`,
                          "Content-Type": "application/json",
                        },
                      }
                    );
                  } catch (err) {
                    // Optionally handle error
                    console.error("Failed to update month", err);
                  }
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {[
                  "January",
                  "February",
                  "March",
                  "April",
                  "May",
                  "June",
                  "July",
                  "August",
                  "September",
                  "October",
                  "November",
                  "December",
                ].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Input Section */}
          <div className="flex gap-4 mb-8 items-end">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
              >
                {editSpend ? (
                  <option value="spent">Spent</option>
                ) : editEarning ? (
                  <option value="earning">Earning</option>
                ) : (
                  <>
                    <option value="earning">Earning</option>
                    <option value="spent">Spent</option>
                  </>
                )}
              </select>
            </div>
            <button
              onClick={handleAdd}
              className="bg-orange-400 hover:bg-orange-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {editId ? "Update" : "Add"}
            </button>
            {editId && (
              <button
                onClick={() => {
                  setEditId("");
                  setTitle("");
                  setAmount("");
                  setType("earning");
                  setEditSpend(false);
                  setEditEarning(false);
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            )}
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-green-100 border-2 border-green-300 rounded-lg p-4 text-center">
              <div className="text-green-700 font-medium mb-1">
                Total Earning
              </div>
              <div className="text-2xl font-bold text-green-800">
                Rs. {totalEarning}
              </div>
            </div>
            <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 text-center">
              <div className="text-red-700 font-medium mb-1">Total Spent</div>
              <div className="text-2xl font-bold text-red-800">
                Rs. {totalSpent}
              </div>
            </div>
            <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 text-center">
              <div className="text-blue-700 font-medium mb-1">Remaining</div>
              <div className="text-2xl font-bold text-blue-800">
                Rs. {remaining}
              </div>
            </div>
          </div>

          {/* Entries Sections */}
          <div className="grid grid-cols-2 gap-8">
            {/* Earning Section */}
            <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-6">
              <h2 className="text-xl font-bold text-orange-800 mb-4">
                Earning
              </h2>
              <div className="space-y-3">
                {earningEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center bg-white rounded-lg p-3 shadow-sm"
                  >
                    <span className="font-medium text-gray-700">
                      {entry.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800">
                        Rs {entry.earning}
                      </span>
                      <button
                        onClick={() => handleEdit(entry.id)}
                        className="text-blue-500 hover:text-blue-700 font-medium text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-500 hover:text-red-700 font-medium text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {earningEntries.length === 0 && (
                  <div className="text-gray-500 text-center py-4">
                    No earnings yet
                  </div>
                )}
              </div>
            </div>

            {/* Spent Section */}
            <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-6">
              <h2 className="text-xl font-bold text-orange-800 mb-4">Spent</h2>
              <div className="space-y-3">
                {spentEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center bg-white rounded-lg p-3 shadow-sm"
                  >
                    <span className="font-medium text-gray-700">
                      {entry.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800">
                        Rs {entry.spending}
                      </span>
                      <button
                        onClick={() => handleEdit(entry.id)}
                        className="text-blue-500 hover:text-blue-700 font-medium text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-500 hover:text-red-700 font-medium text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {spentEntries.length === 0 && (
                  <div className="text-gray-500 text-center py-4">
                    No expenses yet
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
