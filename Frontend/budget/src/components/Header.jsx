import React from "react";
import { Link } from "react-router-dom";

const Header = ({ token }) => {
  return (
    <header className="bg-white bg-opacity-90 backdrop-blur-md shadow p-3">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="text-3xl font-bold text-transparent bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text hover:from-purple-800 hover:to-pink-600 transition-colors duration-150"
          >
            Money Manager
          </Link>
          <Link
            to="/budget"
            className="text-indigo-700 hover:text-indigo-900 font-medium text-lg transition-colors duration-150"
          >
            Budget
          </Link>
        </div>
        <div className="flex gap-3">
          {token ? (
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.reload();
              }}
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-red-600 to-pink-500 text-white font-bold shadow hover:from-red-700 hover:to-pink-600 transition-colors duration-150"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-700 to-indigo-500 text-white font-bold shadow hover:from-blue-800 hover:to-indigo-600 transition-colors duration-150"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-700 to-pink-500 text-white font-bold shadow hover:from-purple-800 hover:to-pink-600 transition-colors duration-150"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
