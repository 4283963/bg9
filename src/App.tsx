import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useParkingStore } from "@/stores/useParkingStore";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import MonthlyCard from "@/pages/MonthlyCard";
import Settings from "@/pages/Settings";
import Layout from "@/components/Layout";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useParkingStore();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/monthly"
          element={
            <ProtectedRoute>
              <MonthlyCard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
