import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { NotificationProvider } from './context/NotificationContext';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AntigravitySystem from './pages/AntigravitySystem';
import ToastContainer from './components/ToastContainer';
import BasketballIntro from './components/BasketballIntro';

function AppRouter() {
  const { page } = useApp();
  if (page === 'student') return <StudentDashboard />;
  if (page === 'admin') return <AdminDashboard />;
  if (page === 'antigravity') return <AntigravitySystem />;
  return <LoginPage />;
}

export function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <NotificationProvider>
      <AppProvider>
        {!introDone && <BasketballIntro onDone={() => setIntroDone(true)} />}
        <AppRouter />
        <ToastContainer />
      </AppProvider>
    </NotificationProvider>
  );
}
