import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{color:'#f1f5f9',textAlign:'center',padding:'4rem'}}>Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
}