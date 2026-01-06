
import React, { useState, useRef } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { Navigation, Phone, User as UserIcon, Car, ShieldCheck, Hash, Info, Camera, ImagePlus, Loader2 } from 'lucide-react';
import { UserRole } from '../types';

export const Auth: React.FC = () => {
  const { login, register } = useTaxi();
  const [isLogin, setIsLogin] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [role, setRole] = useState<UserRole>('passenger');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehiclePlate: '',
    vehicleName: '',
    photo: '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        // Artificial delay for a smoother feedback experience
        setTimeout(() => {
          setFormData({ ...formData, photo: reader.result as string });
          setIsUploading(false);
        }, 800);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login(formData.phone, role);
    } else {
      register({
        name: formData.name,
        phone: formData.phone,
        role,
        vehiclePlate: role === 'driver' ? formData.vehiclePlate : undefined,
        vehicleModel: role === 'driver' ? formData.vehicleName : undefined,
        photo: formData.photo || `https://picsum.photos/seed/${formData.phone}/200`
      });
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col p-6 overflow-y-auto">
      <div className="flex-1 flex flex-col items-center justify-center space-y-8 max-w-md mx-auto w-full py-8">
        <div className="bg-yellow-400 p-5 rounded-3xl shadow-2xl rotate-12">
          <Navigation className="w-12 h-12 text-black -rotate-12" fill="currentColor" />
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-black tracking-tight">RapidTaxi</h2>
          <p className="text-gray-500 font-medium">Sua corrida rápida e segura</p>
        </div>

        <div className="w-full space-y-6">
          <div className="flex p-1 bg-gray-100 rounded-xl">
            <button 
              onClick={() => { setRole('passenger'); setIsLogin(true); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'passenger' ? 'bg-white shadow-md text-black' : 'text-gray-500'}`}
            >
              Passageiro
            </button>
            <button 
              onClick={() => { setRole('driver'); setIsLogin(true); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'driver' ? 'bg-white shadow-md text-black' : 'text-gray-500'}`}
            >
              Motorista
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && role === 'driver' && (
              <div className="flex flex-col items-center pb-4">
                <div 
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                  className={`relative group cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}
                >
                  <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden transition-all group-hover:border-yellow-400">
                    {isUploading ? (
                      <div className="flex flex-col items-center justify-center animate-in fade-in">
                        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
                        <span className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-tighter">Lendo...</span>
                      </div>
                    ) : formData.photo ? (
                      <img src={formData.photo} alt="Preview" className="w-full h-full object-cover animate-in zoom-in-50 duration-300" />
                    ) : (
                      <div className="text-center p-2">
                        <Camera className="w-8 h-8 text-gray-400 mx-auto" />
                        <span className="text-[10px] text-gray-400 font-bold block mt-1 uppercase">Foto</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 bg-black text-white p-1.5 rounded-full border-2 border-white shadow-lg group-hover:bg-yellow-400 group-hover:text-black transition-colors">
                    <ImagePlus className="w-4 h-4" />
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handlePhotoChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                <p className="text-[10px] text-gray-400 font-bold uppercase mt-2 tracking-widest">
                  {isUploading ? 'Processando imagem...' : 'Toque para carregar sua foto'}
                </p>
              </div>
            )}

            {!isLogin && (
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Nome Completo"
                  required
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            )}
            
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="tel" 
                placeholder="Número de Telefone"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            {role === 'driver' && !isLogin && (
              <div className="space-y-4 pt-2 animate-in slide-in-from-top-2">
                <div className="flex items-center gap-2 px-1 text-gray-400">
                  <Info className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Informações do Veículo</span>
                </div>
                
                <div className="relative">
                  <Car className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Nome do Veículo (Ex: Toyota Corolla)"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                    value={formData.vehicleName}
                    onChange={e => setFormData({...formData, vehicleName: e.target.value})}
                  />
                </div>
                
                <div className="relative">
                  <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Placa do Veículo (Ex: ABC-1234)"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                    value={formData.vehiclePlate}
                    onChange={e => setFormData({...formData, vehiclePlate: e.target.value})}
                  />
                </div>
              </div>
            )}

            <button 
              type="submit"
              disabled={isUploading}
              className={`w-full bg-black text-white font-bold py-4 rounded-2xl shadow-lg shadow-black/10 hover:shadow-black/20 hover:scale-[1.01] active:scale-[0.98] transition-all ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLogin ? 'Entrar' : `Cadastrar ${role === 'driver' ? 'Motorista' : 'Passageiro'}`}
            </button>
          </form>

          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="w-full text-center text-sm font-semibold text-gray-600 hover:text-black transition-colors"
          >
            {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entre aqui'}
          </button>
        </div>
      </div>
      
      <div className="mt-auto pt-8 mb-4 flex items-center justify-center gap-2 text-gray-400 text-xs uppercase tracking-widest font-bold">
        <ShieldCheck className="w-4 h-4" />
        Ambiente Seguro
      </div>
    </div>
  );
};
