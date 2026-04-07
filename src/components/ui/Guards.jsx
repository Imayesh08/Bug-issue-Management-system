import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

export class ErrorBoundary extends Component {
  state = { hasError:false, error:null };
  static getDerivedStateFromError(error) { return { hasError:true, error }; }
  render() {
    if (this.state.hasError) return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
          <AlertTriangle size={28} className="text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Something went wrong</h2>
        <p className="text-zinc-500 text-sm max-w-md">{this.state.error?.message}</p>
        <button onClick={()=>this.setState({hasError:false,error:null})} className="btn-primary">Try again</button>
      </div>
    );
    return this.props.children;
  }
}
