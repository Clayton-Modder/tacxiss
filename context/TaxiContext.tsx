
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, Driver, Ride, Message, UserRole, RideStatus } from '../types';

interface TaxiContextType {
  currentUser: User | Driver | null;
  drivers: Driver[];
  rides: Ride[];
  messages: Message[];
  login: (phone: string, role: UserRole) => void;
  logout: () => void;
  register: (user: Partial<User | Driver>) => void;
  toggleOnline: () => void;
  requestRide: (driverId: string, pickup: { lat: number; lng: number }, destination: { lat: number; lng: number }) => void;
  updateRideStatus: (rideId: string, status: RideStatus) => void;
  rateDriver: (driverId: string, rideId: string, stars: number) => void;
  sendMessage: (rideId: string, text: string) => void;
  markMessagesAsRead: (rideId: string) => void;
  simulateRequest: () => void;
}

const TaxiContext = createContext<TaxiContextType | undefined>(undefined);

export const TaxiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | Driver | null>(() => {
    const saved = localStorage.getItem('taxi_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('taxi_drivers');
    return saved ? JSON.parse(saved) : [
      { 
        id: 'd1', 
        name: 'Ricardo Silva', 
        phone: '1199999999', 
        photo: 'https://picsum.photos/seed/d1/200', 
        role: 'driver', 
        vehiclePlate: 'ABC-1234', 
        vehicleModel: 'Toyota Corolla', 
        isOnline: true, 
        isBusy: false, 
        rating: 4.9, 
        ratingCount: 124, 
        location: { lat: -23.5505, lng: -46.6333 }, 
        heading: 0 
      },
    ];
  });

  const [rides, setRides] = useState<Ride[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const simulationInterval = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('taxi_user', JSON.stringify(currentUser));
    localStorage.setItem('taxi_drivers', JSON.stringify(drivers));
  }, [currentUser, drivers]);

  useEffect(() => {
    const activeRide = rides.find(r => r.status === 'accepted' || r.status === 'in_progress');
    
    if (activeRide) {
      if (!simulationInterval.current) {
        simulationInterval.current = setInterval(() => {
          setDrivers(currentDrivers => {
            return currentDrivers.map(d => {
              if (d.id === activeRide.driverId && d.location) {
                const target = activeRide.status === 'accepted' ? activeRide.passengerLocation : activeRide.destinationLocation;
                
                const speed = 0.0002;
                const dLat = target.lat - d.location.lat;
                const dLng = target.lng - d.location.lng;
                const dist = Math.sqrt(dLat*dLat + dLng*dLng);
                
                if (dist < 0.0005) return d;

                const angle = Math.atan2(dLng, dLat) * (180 / Math.PI);
                const nextLat = d.location.lat + (dLat / dist) * speed;
                const nextLng = d.location.lng + (dLng / dist) * speed;

                const updatedDriver = {
                  ...d,
                  location: { lat: nextLat, lng: nextLng },
                  heading: angle
                };

                // Se o motorista simulado for o usuário logado, atualiza o currentUser também
                if (currentUser?.id === d.id) {
                  setCurrentUser(prev => prev ? ({ ...prev, ...updatedDriver }) : null);
                }

                return updatedDriver;
              }
              return d;
            });
          });
        }, 1000);
      }
    } else {
      if (simulationInterval.current) {
        clearInterval(simulationInterval.current);
        simulationInterval.current = null;
      }
    }

    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
    };
  }, [rides, currentUser?.id]);

  const login = (phone: string, role: UserRole) => {
    if (role === 'driver') {
      const found = drivers.find(d => d.phone === phone);
      if (found) setCurrentUser(found);
      else alert("Motorista não cadastrado com este número.");
    } else {
      setCurrentUser({ id: 'p_' + phone, name: 'Passageiro', phone, photo: 'https://picsum.photos/seed/'+phone+'/200', role: 'passenger' });
    }
  };

  const register = (data: Partial<User | Driver>) => {
    const id = 'u' + Math.random().toString(36).substr(2, 4);
    const baseData = {
      ...data,
      id,
      isOnline: data.role === 'driver',
      isBusy: false,
      rating: 5.0,
      ratingCount: 0,
      location: { lat: -23.5505, lng: -46.6333 },
      heading: 0
    };
    
    if (data.role === 'driver') {
      setDrivers(prev => [...prev, baseData as Driver]);
    }
    setCurrentUser(baseData as any);
  };

  const logout = () => {
    setCurrentUser(null);
    setRides([]);
  };

  const toggleOnline = () => {
    if (currentUser?.role === 'driver') {
      const updatedUser = { ...currentUser as Driver, isOnline: !(currentUser as Driver).isOnline };
      setCurrentUser(updatedUser);
      setDrivers(prev => prev.map(d => d.id === updatedUser.id ? updatedUser : d));
    }
  };

  const requestRide = (driverId: string, pickup: { lat: number; lng: number }, destination: { lat: number; lng: number }) => {
    if (!currentUser) return;
    const newRide: Ride = {
      id: 'r' + Math.random().toString(36).substr(2, 4),
      passengerId: currentUser.id,
      driverId,
      passengerLocation: pickup,
      destinationLocation: destination,
      status: 'pending',
      timestamp: Date.now(),
      rated: false,
      price: 15.00 + Math.random() * 10
    };
    setRides(prev => [...prev, newRide]);
  };

  const updateRideStatus = (rideId: string, status: RideStatus) => {
    setRides(prev => prev.map(r => r.id === rideId ? { ...r, status } : r));
    const ride = rides.find(r => r.id === rideId);
    if (!ride) return;

    if (status === 'accepted' || status === 'in_progress') {
      setDrivers(prev => prev.map(d => d.id === ride.driverId ? { ...d, isBusy: true } : d));
    } else if (status === 'completed' || status === 'cancelled') {
      setDrivers(prev => prev.map(d => d.id === ride.driverId ? { ...d, isBusy: false } : d));
    }
  };

  const rateDriver = (driverId: string, rideId: string, stars: number) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        const newCount = d.ratingCount + 1;
        const newRating = ((d.rating * d.ratingCount) + stars) / newCount;
        const updated = { ...d, rating: newRating, ratingCount: newCount };
        
        // Se o motorista avaliado for o usuário atual (em teste/dual role)
        if (currentUser?.id === driverId) {
          setCurrentUser(updated as any);
        }
        return updated;
      }
      return d;
    }));
    setRides(prev => prev.map(r => r.id === rideId ? { ...r, rated: true } : r));
  };

  const sendMessage = (rideId: string, text: string) => {
    if (!currentUser) return;
    const newMessage: Message = { 
      id: Date.now().toString(), 
      rideId, 
      senderId: currentUser.id, 
      text, 
      timestamp: Date.now(),
      status: 'sent'
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const markMessagesAsRead = (rideId: string) => {
    if (!currentUser) return;
    setMessages(prev => prev.map(msg => {
      if (msg.rideId === rideId && msg.senderId !== currentUser.id && msg.status === 'sent') {
        return { ...msg, status: 'read' };
      }
      return msg;
    }));
  };

  const simulateRequest = () => {
    if (currentUser?.role !== 'driver') return;
    const newRide: Ride = {
      id: 'r_sim_' + Date.now(),
      passengerId: 'p_sim',
      driverId: currentUser.id,
      passengerLocation: { lat: -23.5550, lng: -46.6350 },
      destinationLocation: { lat: -23.5650, lng: -46.6500 },
      status: 'pending',
      timestamp: Date.now(),
      rated: false,
      price: 18.50
    };
    setRides(prev => [...prev, newRide]);
  };

  return (
    <TaxiContext.Provider value={{
      currentUser, drivers, rides, messages,
      login, logout, register, toggleOnline, requestRide, updateRideStatus, rateDriver, sendMessage, markMessagesAsRead, simulateRequest
    }}>
      {children}
    </TaxiContext.Provider>
  );
};

export const useTaxi = () => {
  const context = useContext(TaxiContext);
  if (context === undefined) throw new Error('useTaxi deve ser usado dentro de um TaxiProvider');
  return context;
};
