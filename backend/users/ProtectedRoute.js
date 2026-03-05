import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';

const ProtectedRoute = ({ children, perfisPermitidos }) => {
  const { usuario } = useContext(AuthContext);

  if (!usuario || !perfisPermitidos.includes(usuario.perfil)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
export default ProtectedRoute;
