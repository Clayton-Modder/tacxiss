
import React, { useState, useMemo, useEffect } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { MapComponent } from '../components/MapComponent';
import { ChatComponent } from '../components/ChatComponent';
import { Star, MessageCircle, XCircle, Navigation, MapPin, Search, Flag, LocateFixed, Clock, Heart, ThumbsUp } from 'lucide-react';
import { Ride } from '../types';

export const PassengerDashboard: React.FC = () => {
  const { drivers, rides, messages, currentUser, requestRide, updateRideStatus, rateDriver } = useTaxi();
  const [pickupLocation, setPickupLocation] = useState({ lat: -23.5505, lng: -46.6333 });
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [pendingRatingRide, setPendingRatingRide] = useState<Ride | null>(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const activeRide = rides.find(r => r.passengerId === currentUser?.id && ['pending', 'accepted', 'in_progress'].includes(r.status));
  const onlineDrivers = drivers.filter(d => d.isOnline && !d.isBusy);
  const selectedDriver = activeRide ? drivers.find(d => d.id === activeRide.driverId) : null;

  // Watch for completed rides to trigger rating
  useEffect(() => {
    const completedUnrated = rides.find(r => 
      r.passengerId === currentUser?.id && 
      r.status === 'completed' && 
      !r.rated
    );
    if (completedUnrated && !pendingRatingRide) {
      setPendingRatingRide(completedUnrated);
      setRatingValue(0);
    }
  }, [rides, currentUser, pendingRatingRide]);

  // Calculate unread messages for the active ride
  const unreadCount = useMemo(() => {
    if (!activeRide) return 0;
    return messages.filter(m => 
      m.rideId === activeRide.id && 
      m.senderId !== currentUser?.id && 
      m.status === 'sent'
    ).length;
  }, [messages, activeRide, currentUser]);

  const markers: any[] = [
    { ...pickupLocation, title: 'Você', type: 'passenger' }
  ];

  if (destination) {
    markers.push({ ...destination, title: 'Destino', type: 'destination' });
  }

  if (activeRide && selectedDriver?.location) {
    markers.push({ 
      ...selectedDriver.location, 
      title: selectedDriver.name, 
      type: 'driver',
      heading: selectedDriver.heading 
    });
  } else if (!activeRide) {
    onlineDrivers.forEach(d => {
      if (d.location) markers.push({ ...d.location, title: d.name, type: 'driver', heading: d.heading });
    });
  }

  const routePoints = activeRide 
    ? [selectedDriver?.location || pickupLocation, activeRide.destinationLocation]
    : (destination ? [pickupLocation, destination] : []);

  const handleRate = () => {
    if (pendingRatingRide && ratingValue > 0) {
      rateDriver(pendingRatingRide.driverId, pendingRatingRide.id, ratingValue);
      setPendingRatingRide(null);
      setDestination(null); // Clear destination for next trip
    }
  };

  return (
    <div className="flex-1 flex flex-col relative h-full overflow-hidden bg-white">
      <div className="flex-1 relative z-10">
        <MapComponent 
          center={pickupLocation} 
          markers={markers}
          route={routePoints}
          onMapClick={(lat, lng) => !activeRide && setDestination({ lat, lng })}
        />
        
        <div className="absolute top-4 left-4 right-4 z-20 space-y-3">
          {!activeRide ? (
            <div className="bg-white p-4 rounded-3xl shadow-2xl border border-gray-100 flex items-center gap-4 animate-in slide-in-from-top-4">
              <div className="bg-black p-2 rounded-xl">
                <Search className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm font-bold text-gray-800">Para onde vamos hoje?</p>
            </div>
          ) : (
            <div className="bg-black text-white p-4 rounded-3xl shadow-2xl flex items-center justify-between animate-in slide-in-from-top-4 border border-white/10">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-yellow-400 animate-pulse" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-400">Tempo estimado</p>
                  <p className="text-sm font-bold">4 min • R$ 14,90</p>
                </div>
              </div>
              <div className="h-8 w-[1px] bg-gray-800"></div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-gray-400">Status</p>
                <p className="text-sm font-bold text-yellow-400 uppercase tracking-tighter">
                  {activeRide.status === 'pending' ? 'Buscando...' : 
                   activeRide.status === 'accepted' ? 'A caminho' : 'Em viagem'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative z-30 bg-white rounded-t-[2.5rem] shadow-[0_-15px_50px_-15px_rgba(0,0,0,0.15)] p-6 -mt-8">
        {!activeRide ? (
          <div className="space-y-4">
             <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />
             <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                <div className="flex-shrink-0 bg-gray-50 p-4 rounded-2xl border border-gray-100 w-32 cursor-pointer hover:bg-gray-100">
                   <div className="bg-blue-100 w-8 h-8 rounded-lg flex items-center justify-center mb-2">
                      <MapPin className="w-4 h-4 text-blue-600" />
                   </div>
                   <p className="text-xs font-bold">Trabalho</p>
                </div>
                <div className="flex-shrink-0 bg-gray-50 p-4 rounded-2xl border border-gray-100 w-32 cursor-pointer hover:bg-gray-100">
                   <div className="bg-green-100 w-8 h-8 rounded-lg flex items-center justify-center mb-2">
                      <Flag className="w-4 h-4 text-green-600" />
                   </div>
                   <p className="text-xs font-bold">Casa</p>
                </div>
             </div>

             {destination && onlineDrivers.length > 0 && (
               <div className="space-y-3 pt-2">
                 <h4 className="font-black text-gray-900 uppercase text-[10px] tracking-widest">Opções Disponíveis</h4>
                 {onlineDrivers.slice(0, 2).map(d => (
                   <button 
                     key={d.id}
                     onClick={() => requestRide(d.id, pickupLocation, destination)}
                     className="w-full flex items-center gap-4 p-4 rounded-3xl border-2 border-gray-50 hover:border-black transition-all bg-white shadow-sm group"
                   >
                     <img src={d.photo} className="w-12 h-12 rounded-xl object-cover transition-transform group-hover:scale-105" />
                     <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">{d.name}</p>
                          <div className="flex items-center text-yellow-500">
                             <Star className="w-3 h-3 fill-current" />
                             <span className="text-[10px] font-black ml-0.5">{d.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500">{d.vehicleModel}</p>
                     </div>
                     <div className="text-right">
                       <p className="font-black text-black">R$ 14,90</p>
                       <p className="text-[10px] text-green-600 font-bold">3 min</p>
                     </div>
                   </button>
                 ))}
               </div>
             )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />
            <div className="flex items-center gap-4">
               <img src={selectedDriver?.photo} className="w-16 h-16 rounded-2xl object-cover ring-4 ring-gray-50" />
               <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-xl text-gray-900">{selectedDriver?.name}</h4>
                    <div className="flex items-center text-yellow-500 bg-yellow-50 px-2 py-0.5 rounded-lg">
                       <Star className="w-3 h-3 fill-current" />
                       <span className="text-xs font-black ml-1">{selectedDriver?.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                     <span className="bg-yellow-400 text-black text-[10px] font-black px-2 py-0.5 rounded uppercase">{selectedDriver?.vehiclePlate}</span>
                     <span className="text-xs font-bold text-gray-400">• {selectedDriver?.vehicleModel}</span>
                  </div>
               </div>
               <button 
                onClick={() => setShowChat(true)} 
                className="bg-gray-100 p-4 rounded-2xl text-black active:scale-90 transition-all relative"
               >
                  <MessageCircle className="w-6 h-6" />
                  {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white shadow-sm animate-in zoom-in">
                      {unreadCount}
                    </div>
                  )}
               </button>
            </div>
            <button 
              onClick={() => updateRideStatus(activeRide.id, 'cancelled')}
              className="w-full py-4 rounded-2xl bg-red-50 text-red-600 font-black text-sm uppercase tracking-widest hover:bg-red-100 transition-all active:scale-[0.98]"
            >
              Cancelar Corrida
            </button>
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {pendingRatingRide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl relative animate-in zoom-in-95 duration-300 text-center">
            <div className="bg-yellow-400 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-yellow-400/20">
               <ThumbsUp className="w-10 h-10 text-black" />
            </div>
            
            <h3 className="text-2xl font-black text-gray-900 mb-2">Como foi sua viagem?</h3>
            <p className="text-gray-500 text-sm mb-8">Sua avaliação ajuda a manter a qualidade do RapidTaxi.</p>
            
            <div className="flex justify-center gap-2 mb-10">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRatingValue(star)}
                  className="transition-all transform active:scale-90 hover:scale-110"
                >
                  <Star 
                    className={`w-10 h-10 ${
                      (hoverRating || ratingValue) >= star 
                        ? 'text-yellow-400 fill-current' 
                        : 'text-gray-200'
                    }`}
                  />
                </button>
              ))}
            </div>
            
            <div className="space-y-3">
              <button 
                onClick={handleRate}
                disabled={ratingValue === 0}
                className={`w-full py-5 rounded-3xl font-black text-lg shadow-xl transition-all ${
                  ratingValue > 0 
                    ? 'bg-black text-white hover:bg-gray-900 active:scale-95' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                ENVIAR AVALIAÇÃO
              </button>
              <button 
                onClick={() => setPendingRatingRide(null)}
                className="w-full py-4 text-gray-400 text-xs font-black uppercase tracking-widest"
              >
                Pular
              </button>
            </div>
          </div>
        </div>
      )}

      {showChat && activeRide && <ChatComponent rideId={activeRide.id} onClose={() => setShowChat(false)} />}
    </div>
  );
};
