
import React from 'react';
import { useTaxi } from '../context/TaxiContext';
import { Clock, MapPin, Flag, XCircle, CheckCircle2, History, Star } from 'lucide-react';

export const RideHistory: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { rides, currentUser, drivers } = useTaxi();

  const historyRides = rides
    .filter(r => 
      (r.passengerId === currentUser?.id || r.driverId === currentUser?.id) && 
      (r.status === 'completed' || r.status === 'cancelled')
    )
    .sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex-1 flex flex-col bg-gray-50 animate-in fade-in duration-300">
      <div className="p-6 space-y-2">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
          <History className="w-6 h-6" /> Suas Viagens
        </h2>
        <p className="text-sm font-medium text-gray-500">Histórico completo de atividades</p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-20 space-y-4 custom-scrollbar">
        {historyRides.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-sm border border-gray-100">
              <Clock className="w-10 h-10 text-gray-300" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-gray-800">Nada por aqui ainda</p>
              <p className="text-xs text-gray-500 px-10">Suas corridas concluídas e canceladas aparecerão nesta lista.</p>
            </div>
            <button 
              onClick={onBack}
              className="text-yellow-600 text-sm font-black uppercase tracking-widest pt-4"
            >
              Voltar ao Início
            </button>
          </div>
        ) : (
          historyRides.map(ride => {
            const isDriver = currentUser?.role === 'driver';
            const otherUser = isDriver 
              ? { name: 'Passageiro', photo: 'https://picsum.photos/seed/p/200' }
              : drivers.find(d => d.id === ride.driverId);

            return (
              <div 
                key={ride.id} 
                className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-md transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={otherUser?.photo || 'https://picsum.photos/seed/user/200'} 
                      alt="User" 
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-gray-50"
                    />
                    <div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-tighter">
                        {isDriver ? 'Passageiro' : 'Motorista'}
                      </p>
                      <p className="font-bold text-gray-900">{otherUser?.name || 'Usuário'}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    ride.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {ride.status === 'completed' ? (
                      <><CheckCircle2 className="w-3 h-3" /> Concluída</>
                    ) : (
                      <><XCircle className="w-3 h-3" /> Cancelada</>
                    )}
                  </div>
                </div>

                <div className="space-y-3 relative before:absolute before:left-[9px] before:top-3 before:bottom-3 before:w-[1px] before:bg-gray-100">
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-4 h-4 bg-white border-2 border-blue-500 rounded-full"></div>
                    <p className="text-xs text-gray-600 font-medium truncate">Origem</p>
                  </div>
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-4 h-4 bg-white border-2 border-red-500 rounded-sm rotate-45"></div>
                    <p className="text-xs text-gray-600 font-medium truncate">Destino</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                      <Clock className="w-3 h-3" />
                      {new Date(ride.timestamp).toLocaleDateString()} • {new Date(ride.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    {!isDriver && ride.status === 'completed' && ride.rated && (
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-[10px] font-black uppercase">Avaliada</span>
                      </div>
                    )}
                  </div>
                  <div className="font-black text-gray-900 text-lg">
                    {ride.status === 'completed' ? `R$ ${(ride.price || 18.90).toFixed(2).replace('.', ',')}` : '---'}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
