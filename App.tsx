
import React, { useState } from 'react';
import { TaxiProvider, useTaxi } from './context/TaxiContext';
import { Layout } from './components/Layout';
import { Auth } from './views/Auth';
import { DriverDashboard } from './views/DriverDashboard';
import { PassengerDashboard } from './views/PassengerDashboard';
import { RideHistory } from './views/RideHistory';
import { NotificationSystem } from './components/NotificationSystem';

const AppContent: React.FC = () => {
  const { currentUser } = useTaxi();
  const [showHistory, setShowHistory] = useState(false);

  if (!currentUser) {
    return <Auth />;
  }

  const toggleHistory = () => setShowHistory(!showHistory);

  return (
    <Layout showHistory={showHistory} onToggleHistory={toggleHistory}>
      <NotificationSystem />
      {showHistory ? (
        <RideHistory onBack={() => setShowHistory(false)} />
      ) : (
        currentUser.role === 'driver' ? <DriverDashboard /> : <PassengerDashboard />
      )}
    </Layout>
  );
};

export default function App() {
  return (
    <TaxiProvider>
      <AppContent />
    </TaxiProvider>
  );
}
