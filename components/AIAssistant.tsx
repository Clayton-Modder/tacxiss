
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Sparkles, X, Send, MapPin, Video, Brain, Loader2, Play, ExternalLink } from 'lucide-react';
import { useTaxi } from '../context/TaxiContext';
import { AIMessage } from '../types';

export const AIAssistant: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser } = useTaxi();
  const [messages, setMessages] = useState<AIMessage[]>([
    { role: 'assistant', content: `Olá ${currentUser?.name}! Sou seu assistente RapidTaxi. Posso encontrar lugares próximos, resolver problemas complexos ou até criar vídeos para você. Como posso ajudar?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleChat = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Se a mensagem mencionar lugares ou "perto", "onde", usamos Maps Grounding com 2.5 Flash
      const isMapQuery = /onde|perto|próximo|localizar|restaurante|posto|hospital/i.test(userMsg);
      
      if (isMapQuery) {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: userMsg,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: { latitude: -23.5505, longitude: -46.6333 } // Default SP, idealmente pegar do GPS
              }
            }
          }
        });

        const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks
          ?.filter(chunk => chunk.maps)
          ?.map(chunk => ({ uri: chunk.maps!.uri, title: chunk.maps!.title })) || [];

        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: response.text || "Encontrei alguns locais para você:", 
          mapsLinks: links 
        }]);
      } else {
        // Chat normal ou Thinking com Gemini 3 Pro
        const response = await ai.models.generateContent({
          model: "gemini-3-pro-preview",
          contents: userMsg,
          config: useThinking ? { 
            thinkingConfig: { thinkingBudget: 32768 } 
          } : undefined
        });

        setMessages(prev => [...prev, { role: 'assistant', content: response.text || "Desculpe, não consegui processar isso.", isThinking: useThinking }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Erro ao conectar com a IA. Verifique sua conexão." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!input.trim()) {
      alert("Descreva o vídeo que deseja gerar no campo de texto.");
      return;
    }

    try {
      // @ts-ignore
      if (!await window.aistudio.hasSelectedApiKey()) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }

      setIsGeneratingVideo(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: input,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      const videoUrl = `${downloadLink}&key=${process.env.API_KEY}`;
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "Vídeo gerado com sucesso!", 
        videoUrl 
      }]);
      setInput('');
    } catch (error) {
      alert("Erro na geração de vídeo. Verifique se você tem uma chave faturada selecionada.");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-lg h-[80vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-black to-gray-800 p-6 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-400 p-2 rounded-xl">
              <Sparkles className="w-6 h-6 text-black" />
            </div>
            <div>
              <h2 className="font-black text-lg tracking-tight">RapidAI Assistant</h2>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Powered by Gemini 3</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50 custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-3xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-black text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
              }`}>
                {msg.isThinking && (
                  <div className="flex items-center gap-2 text-[10px] font-black text-yellow-500 uppercase mb-2">
                    <Brain className="w-3 h-3" /> Processamento Profundo
                  </div>
                )}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                
                {msg.mapsLinks && msg.mapsLinks.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.mapsLinks.map((link, j) => (
                      <a key={j} href={link.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-blue-50 text-blue-600 p-2 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">
                        <MapPin className="w-3 h-3" /> {link.title} <ExternalLink className="w-3 h-3 ml-auto" />
                      </a>
                    ))}
                  </div>
                )}

                {msg.videoUrl && (
                  <div className="mt-3 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                    <video controls className="w-full h-auto">
                      <source src={msg.videoUrl} type="video/mp4" />
                    </video>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />
                <span className="text-xs font-bold text-gray-400 uppercase">A IA está pensando...</span>
              </div>
            </div>
          )}
        </div>

        {/* Actions & Input */}
        <div className="p-6 bg-white border-t border-gray-100 space-y-4">
          <div className="flex gap-2">
            <button 
              onClick={() => setUseThinking(!useThinking)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                useThinking ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' : 'bg-gray-100 text-gray-400'
              }`}
            >
              <Brain className="w-4 h-4" /> Thinking Mode
            </button>
            <button 
              onClick={handleGenerateVideo}
              disabled={isGeneratingVideo}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase transition-all bg-black text-white ${
                isGeneratingVideo ? 'opacity-50' : 'hover:scale-[1.02]'
              }`}
            >
              {isGeneratingVideo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4 text-yellow-400" />}
              Gerar Vídeo Veo
            </button>
          </div>

          <div className="relative">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleChat()}
              placeholder="Pergunte qualquer coisa..."
              className="w-full bg-gray-100 rounded-2xl py-4 pl-6 pr-14 focus:ring-2 focus:ring-yellow-400 focus:bg-white transition-all outline-none font-medium"
            />
            <button 
              onClick={handleChat}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-black text-yellow-400 rounded-xl flex items-center justify-center disabled:opacity-30 active:scale-90 transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
