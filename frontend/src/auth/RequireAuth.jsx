import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { PageSpinner } from '../components/Spinner';

export default function RequireAuth({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'checking') return <PageSpinner label="Checking your session" />;
  if (status === 'out') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
