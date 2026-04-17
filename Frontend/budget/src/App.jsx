// App.jsx

import "./App.css";
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Login from "./pages/login.jsx";
import SignUp from "./pages/Signup.jsx";
import Main from "./pages/main.jsx";
import Layout from "./components/Layout";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <div className="text-center mt-20 text-gray-600 text-xl">
                Home - Money Manager
              </div>
            }
          />
          <Route path="/budget/:id" element={<div>Hello</div>} />
          <Route path="/budget" element={<Main />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>
      </Routes>
    </Router>
  );
}
