// App.jsx (Sign-up Page, Tailwind UI only, no logic)
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: fullName,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Sign up failed. Please try again.");
        setLoading(false);
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
        console.log(data.token);
        window.location.href = "/";
        // Optionally redirect or show success
      } else {
        setError("No token received. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="signup-container min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="signup-card border border-gray-200 rounded-3xl p-10 w-full max-w-4xl bg-white/95 backdrop-blur-sm shadow-xl transform hover:scale-[1.02] transition-all duration-300">
        {/* Header */}
        <div className="signup-header text-center mb-10">
          <h1 className="signup-title text-4xl font-extrabold text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text mb-4">
            Money Manager
          </h1>
          <p className="signup-subtitle text-gray-600 text-lg">
            Join to securely manage your finances
          </p>
        </div>

        {/* Sign Up Form */}
        <form className="signup-form space-y-6" onSubmit={handleSubmit}>
          <div className="signup-field">
            <label className="signup-label block text-gray-700 font-medium mb-2">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              className="signup-input w-full border border-gray-200 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 transition-all duration-200"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="signup-field">
            <label className="signup-label block text-gray-700 font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              className="signup-input w-full border border-gray-200 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 transition-all duration-200"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="signup-field">
            <label className="signup-label block text-gray-700 font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password"
              className="signup-input w-full border border-gray-200 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 transition-all duration-200"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="signup-error text-red-500 text-sm text-center">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="signup-button w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
            disabled={loading}
          >
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Signup;
