import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './screens/Home';
import Login from './screens/Login';
import TournamentList from './screens/TournamentList';
import TournamentDetail from './screens/TournamentDetail';
import Profile from './screens/Profile';
import Wallet from './screens/Wallet';
import Leaderboard from './screens/Leaderboard';
import AdminPanel from './screens/AdminPanel';
import AdminLogin from './screens/AdminLogin';
import Notifications from './screens/Notifications';
import Settings from './screens/Settings';
import SpinWin from './screens/SpinWin';
import './index.css';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-ax-dark" />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAdmin = localStorage.getItem('arenax_admin') === 'true';
  if (!isAdmin) return <Navigate to="/admin-login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tournaments" element={<TournamentList />} />
        <Route path="/tournament/:id" element={<TournamentDetail />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/wallet" element={<PrivateRoute><Wallet /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        <Route path="/spin" element={<SpinWin />} />
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
