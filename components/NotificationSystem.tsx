
import React, { useState, useEffect, useRef } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { Bell, CheckCircle, Info, X, AlertTriangle, Navigation } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}

export const NotificationSystem: React.FC = () => {
  const { rides, currentUser } = useTaxi();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const lastRidesCount = useRef(rides.length);
  const processedRides = useRef<Record<string, string>>({}); // rideId: lastStatus

  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [{ id, title, message, type }, ...prev]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);

    // Play a soft notification sound
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
      audio.volume = 0.4;
      audio.play().catch(() => {}); // Ignore autoplay blocks
    } catch (e) {}
  };

  useEffect(() => {
    rides.forEach(ride => {
      const prevStatus = processedRides.current[ride.id];
      const isMyRide = ride.passengerId === currentUser?.id || ride.driverId === currentUser?.id;

      if (!isMyRide) return;

      // New Ride Request (For Driver)
      if (currentUser?.role === 'driver' && ride.status === 'pending' && !prevStatus) {
        addNotification('Nova Solicitação!', 'Você tem uma nova viagem pendente.', 'warning');
      }

      // Status Updates (For Passenger)
      if (currentUser?.role === 'passenger' && prevStatus !== ride.status) {
        if (ride.status === 'accepted') {
          addNotification('Motorista a caminho!', 'Sua corrida foi aceita e o motorista está vindo.', 'success');
        } else if (ride.status === 'in_progress') {
          addNotification('Viagem iniciada', 'Tenha uma ótima viagem!', 'info');
        } else if (ride.status === 'completed') {
          addNotification('Chegamos!', 'Sua viagem foi concluída com sucesso.', 'success');
        } else if (ride.status === 'cancelled') {
          addNotification('Corrida Cancelada', 'Infelizmente sua corrida foi cancelada.', 'warning');
        }
      }

      processedRides.current[ride.id] = ride.status;
    });
  }, [rides, currentUser]);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 left-4 right-4 z-[100] flex flex-col gap-3 pointer-events-none">
      {notifications.map(n => (
        <div 
          key={n.id}
          className={`pointer-events-auto flex items-start gap-4 p-4 rounded-2xl shadow-2xl border bg-white animate-in slide-in-from-top-10 fade-in duration-300 ${
            n.type === 'success' ? 'border-green-100' : 
            n.type === 'warning' ? 'border-yellow-100' : 'border-blue-100'
          }`}
        >
          <div className={`p-2 rounded-xl ${
            n.type === 'success' ? 'bg-green-100 text-green-600' : 
            n.type === 'warning' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'
          }`}>
            {n.type === 'success' ? <CheckCircle className="w-5 h-5" /> : 
             n.type === 'warning' ? <Bell className="w-5 h-5" /> : <Info className="w-5 h-5" />}
          </div>
          
          <div className="flex-1">
            <h4 className="font-bold text-sm text-gray-900">{n.title}</h4>
            <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
          </div>

          <button 
            onClick={() => removeNotification(n.id)}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
