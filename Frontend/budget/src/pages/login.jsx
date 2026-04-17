import React, { useState } from "react";

export default function Main() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data?.error || "Login failed. Please try again.");
        return;
      }

      const data = await response.json();
      if (data.token) {
        localStorage.setItem("token", data.token);
        // Optionally redirect or reload
        window.location.href = "/";
      } else {
        setError("No token received. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <div className="login-container min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4">
      <div className="login-card border border-gray-200 rounded-3xl p-10 w-full max-w-4xl bg-white/95 backdrop-blur-sm shadow-xl transform hover:scale-[1.02] transition-all duration-300">
        {/* Header */}
        <div className="login-header text-center mb-10">
          <h1 className="login-title text-4xl font-extrabold text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text mb-4">
            Money Manager
          </h1>
          <p className="login-subtitle text-gray-600 text-lg">
            Securely access your finances
          </p>
        </div>

        {/* Login Form */}
        <form className="login-form space-y-6" onSubmit={handleLogin}>
          <div className="login-field">
            <label className="login-label block text-gray-700 font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              className="login-input w-full border border-gray-200 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 transition-all duration-200"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="login-field">
            <label className="login-label block text-gray-700 font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              className="login-input w-full border border-gray-200 rounded-xl px-6 py-3 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-400 transition-all duration-200"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <div className="login-error text-red-500 text-sm text-center">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="login-button w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
          >
            Login
          </button>
          <div className="login-footer text-center">
            <p className="login-footer-text text-gray-500 text-sm mt-2">
              Don't have an account?{" "}
              <a
                href="/signup"
                className="login-link text-purple-600 hover:text-purple-800 cursor-pointer"
              >
                Sign Up
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
