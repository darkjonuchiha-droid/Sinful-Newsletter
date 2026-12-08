import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth';
import Layout from './pages/Layout';
import Login from './pages/Login';
import Packages from './pages/Packages';
import Subscribers from './pages/Subscribers';
import Calendar from './pages/Calendar';
import Kiosks from './pages/Kiosks';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/" element={<Navigate to="/packages" replace />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/subscribers" element={<Subscribers />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/kiosks" element={<Kiosks />} />
      </Route>
      <Route path="*" element={<Navigate to="/packages" replace />} />
    </Routes>
  );
}
