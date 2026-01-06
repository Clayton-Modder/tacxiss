
import React, { useState } from 'react';
import { useTaxi } from '../context/TaxiContext';
import { LogOut, User as UserIcon, Navigation, History, Sparkles } from 'lucide-react';
import { AIAssistant } from './AIAssistant';

interface LayoutProps {
  children: React.ReactNode;
  showHistory: boolean;
  onToggleHistory: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, showHistory, onToggleHistory }) => {
  const { currentUser, logout } = useTaxi();
  const [showAI, setShowAI] = useState(false);

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-white shadow-xl relative">
      {currentUser && (
        <header className="sticky top-0 z-50 bg-black text-white p-4 flex justify-between items-center">
          <div 
            className="flex items-center gap-3 cursor-pointer" 
            onClick={() => showHistory && onToggleHistory()}
          >
            <div className="bg-yellow-400 p-1.5 rounded-lg">
              <Navigation className="w-5 h-5 text-black" fill="currentColor" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">RapidTaxi</h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowAI(true)}
              className="p-2 bg-yellow-400 text-black rounded-full hover:scale-110 active:scale-90 transition-all shadow-lg shadow-yellow-400/20"
              title="IA Assistant"
            >
              <Sparkles className="w-5 h-5" />
            </button>
            <button 
              onClick={onToggleHistory}
              className={`p-2 rounded-full transition-all ${showHistory ? 'bg-white/20 text-white' : 'hover:bg-gray-800 text-gray-400'}`}
              title="Histórico de Viagens"
            >
              <History className="w-5 h-5" />
            </button>
            <button 
              onClick={logout}
              className="p-2 hover:bg-gray-800 text-gray-400 rounded-full transition-colors"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>
      )}
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>

      {showAI && <AIAssistant onClose={() => setShowAI(false)} />}
    </div>
  );
};
