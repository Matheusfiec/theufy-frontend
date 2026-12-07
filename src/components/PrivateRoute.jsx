import { Navigate } from 'react-router-dom';

// Rota Protegida: bloqueia acesso sem token no LocalStorage (Requisito 2)
export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('@fiecfy:token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
