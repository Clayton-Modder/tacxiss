
import React, { useState, useMemo } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { ChatComponent } from '../components/ChatComponent';
import { Power, MapPin, XCircle, MessageCircle, Navigation, User as UserIcon, HelpCircle, Flag, Clock, Bell, Star, Car, Hash, Shield, X } from 'lucide-react';
import { MapComponent } from '../components/MapComponent';
import { Driver } from '../types';

export const DriverDashboard: React.FC = () => {
  const { currentUser, toggleOnline, rides, messages, updateRideStatus, simulateRequest } = useTaxi();
  const [showChat, setShowChat] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const driver = currentUser as Driver;
  if (!driver) return null;

  const pendingRide = rides.find(r => r.driverId === driver.id && r.status === 'pending');
  const activeRide = rides.find(r => r.driverId === driver.id && (r.status === 'accepted' || r.status === 'in_progress'));

  // Calculate unread messages for the active ride
  const unreadCount = useMemo(() => {
    if (!activeRide) return 0;
    return messages.filter(m => 
      m.rideId === activeRide.id && 
      m.senderId !== currentUser?.id && 
      m.status === 'sent'
    ).length;
  }, [messages, activeRide, currentUser]);

  const markers: any[] = [];
  if (driver.location) markers.push({ ...driver.location, title: 'Você', type: 'driver', heading: driver.heading });
  if (activeRide) {
    markers.push({ ...activeRide.passengerLocation, title: 'Passageiro', type: 'passenger' });
    markers.push({ ...activeRide.destinationLocation, title: 'Destino', type: 'destination' });
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden">
      <div className="flex-1 relative">
         <MapComponent 
            center={driver.location || { lat: -23.5505, lng: -46.6333 }}
            markers={markers}
            route={activeRide ? [driver.location, activeRide.passengerLocation, activeRide.destinationLocation] : []}
         />

         {/* Overlay de Status & Perfil */}
         <div className="absolute top-4 left-4 right-4 z-20">
            <div className="bg-white p-3 rounded-3xl shadow-2xl flex items-center justify-between border border-gray-100">
               <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setShowProfile(true)}
                    className="relative group active:scale-95 transition-transform"
                  >
                    <img src={driver.photo} alt="Profile" className="w-10 h-10 rounded-xl object-cover ring-2 ring-gray-50" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-yellow-400 border-2 border-white rounded-full flex items-center justify-center">
                       <Star className="w-2 h-2 text-black fill-current" />
                    </div>
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                       <p className="font-black text-gray-900 text-sm">{driver.name.split(' ')[0]}</p>
                       <div className="flex items-center text-yellow-500">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-[10px] font-black ml-0.5">{driver.rating.toFixed(1)}</span>
                       </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <div className={`w-1.5 h-1.5 rounded-full ${driver.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                       <p className="font-bold text-gray-400 uppercase text-[9px] tracking-widest">
                          {driver.isOnline ? 'Online' : 'Offline'}
                       </p>
                    </div>
                  </div>
               </div>
               <div className="flex items-center gap-2">
                 <button onClick={toggleOnline} className={`px-4 py-2 rounded-2xl font-black text-[10px] uppercase tracking-wider transition-all shadow-sm ${driver.isOnline ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {driver.isOnline ? 'Desligar' : 'Ligar'}
                 </button>
               </div>
            </div>
         </div>

         {/* Solicitação estilo Uber */}
         {pendingRide && (
            <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-md flex items-end p-6 animate-in fade-in duration-500">
               <div className="bg-white w-full rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-700">
                  <div className="flex justify-between items-center mb-6">
                     <div className="flex items-center gap-3">
                        <div className="bg-yellow-400 p-2 rounded-full animate-bounce">
                           <Bell className="w-6 h-6 text-black" />
                        </div>
                        <h3 className="text-3xl font-black text-black italic">NOVA VIAGEM</h3>
                     </div>
                     <div className="bg-black text-yellow-400 px-5 py-3 rounded-2xl font-black text-xl shadow-lg ring-4 ring-yellow-400/20">R$ 18,50</div>
                  </div>
                  
                  <div className="space-y-4 mb-8">
                     <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                        <div className="bg-blue-100 p-2 rounded-xl"><MapPin className="w-5 h-5 text-blue-600" /></div>
                        <div>
                           <p className="text-[10px] font-black text-gray-400 uppercase">Embarque</p>
                           <p className="text-sm font-bold text-gray-800">Local Atual • 1.2km</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                        <div className="bg-red-100 p-2 rounded-xl"><Flag className="w-5 h-5 text-red-600" /></div>
                        <div>
                           <p className="text-[10px] font-black text-gray-400 uppercase">Destino</p>
                           <p className="text-sm font-bold text-gray-800">Centro da Cidade • 4.5km</p>
                        </div>
                     </div>
                  </div>

                  <div className="flex gap-4">
                     <button 
                        onClick={() => updateRideStatus(pendingRide.id, 'accepted')} 
                        className="flex-1 bg-black text-white py-6 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all animate-pulse hover:animate-none"
                     >
                        ACEITAR
                     </button>
                     <button 
                        onClick={() => updateRideStatus(pendingRide.id, 'cancelled')} 
                        className="p-6 rounded-3xl bg-gray-100 text-gray-400 hover:text-red-500 transition-colors"
                     >
                        <XCircle className="w-8 h-8" />
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>

      {activeRide && (
         <div className="bg-white p-6 rounded-t-[2.5rem] shadow-2xl z-30 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-4">
                  <div className="bg-black p-3 rounded-2xl"><Navigation className="w-6 h-6 text-yellow-400" /></div>
                  <div>
                     <p className="text-[10px] font-black uppercase text-gray-400">Navegando para</p>
                     <p className="font-bold text-lg">{activeRide.status === 'accepted' ? 'Passageiro' : 'Destino Final'}</p>
                  </div>
               </div>
               <button onClick={() => setShowChat(true)} className="bg-gray-100 p-4 rounded-2xl relative active:scale-90 transition-transform">
                  <MessageCircle className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-yellow-400 text-black text-[10px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white shadow-sm animate-in zoom-in">
                      {unreadCount}
                    </div>
                  )}
               </button>
            </div>
            
            <button 
               onClick={() => updateRideStatus(activeRide.id, activeRide.status === 'accepted' ? 'in_progress' : 'completed')}
               className={`w-full py-5 rounded-3xl font-black text-lg transition-all shadow-xl active:scale-95 ${
                  activeRide.status === 'accepted' ? 'bg-yellow-400 text-black' : 'bg-green-500 text-white'
               }`}
            >
               {activeRide.status === 'accepted' ? 'CONFIRMAR EMBARQUE' : 'FINALIZAR VIAGEM'}
            </button>
         </div>
      )}

      {/* Botão de Ajuda para Teste */}
      {driver.isOnline && !activeRide && !pendingRide && (
         <div className="absolute bottom-10 left-0 right-0 flex justify-center z-20">
            <button onClick={simulateRequest} className="bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-lg border border-gray-100 flex items-center gap-2 text-sm font-bold text-gray-500 hover:bg-white transition-colors">
               <HelpCircle className="w-4 h-4" /> Simular Pedido
            </button>
         </div>
      )}

      {/* Profile Overlay */}
      {showProfile && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/40" onClick={() => setShowProfile(false)} />
           <div className="bg-white w-full max-w-lg rounded-t-[3rem] p-8 shadow-2xl relative animate-in slide-in-from-bottom-10 duration-500">
              <button 
                onClick={() => setShowProfile(false)}
                className="absolute top-6 right-8 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
              
              <div className="flex flex-col items-center mb-8">
                 <div className="relative mb-4">
                    <img src={driver.photo} alt="Avatar" className="w-28 h-28 rounded-[2.5rem] object-cover border-4 border-yellow-400 shadow-xl" />
                    <div className="absolute -bottom-2 -right-2 bg-black text-white px-3 py-1 rounded-full border-2 border-white flex items-center gap-1 shadow-lg">
                       <Star className="w-3 h-3 text-yellow-400 fill-current" />
                       <span className="text-xs font-black">{driver.rating.toFixed(1)}</span>
                    </div>
                 </div>
                 <h3 className="text-2xl font-black text-gray-900">{driver.name}</h3>
                 <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mt-1">Motorista Parceiro RapidTaxi</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                 <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                    <Car className="w-6 h-6 text-blue-500 mb-2" />
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Veículo</p>
                    <p className="text-sm font-bold text-gray-800">{driver.vehicleModel}</p>
                 </div>
                 <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 flex flex-col items-center text-center">
                    <Hash className="w-6 h-6 text-green-500 mb-2" />
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">Placa</p>
                    <p className="text-sm font-bold text-gray-800">{driver.vehiclePlate}</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <div className="bg-white p-2 rounded-xl"><Shield className="w-4 h-4 text-gray-400" /></div>
                       <p className="text-xs font-bold text-gray-600">Documentação em dia</p>
                    </div>
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                 </div>
                 <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <div className="bg-white p-2 rounded-xl"><Clock className="w-4 h-4 text-gray-400" /></div>
                       <p className="text-xs font-bold text-gray-600">Membro desde Nov 2023</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {showChat && activeRide && <ChatComponent rideId={activeRide.id} onClose={() => setShowChat(false)} />}
    </div>
  );
};
