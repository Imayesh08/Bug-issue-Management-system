import { useAuth } from '../../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import { DeveloperDashboard, TesterDashboard } from './DeveloperDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  if (user?.role === 'admin')     return <AdminDashboard />;
  if (user?.role === 'developer') return <DeveloperDashboard />;
  return <TesterDashboard />;
}
