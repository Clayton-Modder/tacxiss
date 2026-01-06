
import React, { useEffect, useRef, useState } from 'react';

interface MapProps {
  center: { lat: number; lng: number };
  markers?: Array<{ 
    lat: number; 
    lng: number; 
    title: string; 
    type?: 'driver' | 'passenger' | 'destination';
    heading?: number;
  }>;
  route?: Array<{ lat: number; lng: number }>;
  zoom?: number;
  onMapClick?: (lat: number, lng: number) => void;
}

export const MapComponent: React.FC<MapProps> = ({ center, markers = [], route = [], zoom = 15, onMapClick }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const markerLayer = useRef<any>(null);
  const routeLayer = useRef<any>(null);
  const persistentMarkers = useRef<Map<string, any>>(new Map());
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const [roadPath, setRoadPath] = useState<any[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Inicialização do Mapa com retry se o script global não estiver pronto
  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current || leafletMap.current) return;
      
      // @ts-ignore
      const L = window.L;
      if (!L) {
        console.warn('Leaflet (L) não encontrado, tentando novamente em 100ms...');
        setTimeout(initMap, 100);
        return;
      }

      leafletMap.current = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        tap: true
      }).setView([center.lat, center.lng], zoom);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '© CARTO'
      }).addTo(leafletMap.current);

      routeLayer.current = L.layerGroup().addTo(leafletMap.current);
      markerLayer.current = L.layerGroup().addTo(leafletMap.current);

      leafletMap.current.on('click', (e: any) => {
        if (onMapClick) onMapClick(e.latlng.lat, e.latlng.lng);
      });

      setIsReady(true);
      
      // Forçar atualização de tamanho inicial
      setTimeout(() => {
        leafletMap.current?.invalidateSize();
      }, 200);
    };

    initMap();

    resizeObserver.current = new ResizeObserver(() => {
      if (leafletMap.current) {
        leafletMap.current.invalidateSize();
      }
    });
    
    if (mapRef.current) {
      resizeObserver.current.observe(mapRef.current);
    }

    return () => {
      if (resizeObserver.current) resizeObserver.current.disconnect();
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // BUSCA DE ROTA REALISTA
  useEffect(() => {
    if (!isReady || route.length < 2) {
      setRoadPath([]);
      return;
    }

    const fetchRoute = async () => {
      try {
        const start = route[0];
        const end = route[route.length - 1];
        const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 'Ok' && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map((c: any) => ({
            lat: c[1],
            lng: c[0]
          }));
          setRoadPath(coords);
        } else {
          setRoadPath(route);
        }
      } catch (error) {
        setRoadPath(route);
      }
    };

    fetchRoute();
  }, [route, isReady]);

  // Atualização de Marcadores e Desenho da Rota
  useEffect(() => {
    if (!leafletMap.current || !isReady) return;
    // @ts-ignore
    const L = window.L;

    routeLayer.current.clearLayers();

    if (roadPath.length > 1) {
      const pathCoords = roadPath.map(p => [p.lat, p.lng]);
      L.polyline(pathCoords, { color: '#000', weight: 6, opacity: 0.1 }).addTo(routeLayer.current);
      L.polyline(pathCoords, { color: '#2563eb', weight: 4, opacity: 0.8, lineJoin: 'round' }).addTo(routeLayer.current);
    }

    const currentMarkerTitles = new Set(markers.map(m => m.title));
    persistentMarkers.current.forEach((marker, title) => {
      if (!currentMarkerTitles.has(title)) {
        marker.remove();
        persistentMarkers.current.delete(title);
      }
    });

    markers.forEach(m => {
      let iconHtml = '';
      if (m.type === 'driver') {
        iconHtml = `<div class="relative transition-transform duration-[1000ms] ease-linear" style="transform: rotate(${m.heading || 0}deg)">
          <svg width="42" height="42" viewBox="0 0 100 100" class="drop-shadow-2xl">
            <rect x="25" y="15" width="50" height="70" rx="12" fill="black" />
            <rect x="30" y="20" width="40" height="20" rx="4" fill="#3b82f6" opacity="0.8" />
            <circle cx="25" cy="30" r="6" fill="#111" />
            <circle cx="75" cy="30" r="6" fill="#111" />
            <circle cx="25" cy="70" r="6" fill="#111" />
            <circle cx="75" cy="70" r="6" fill="#111" />
            <rect x="35" y="10" width="30" height="5" rx="2" fill="#fbbf24" /> 
          </svg>
        </div>`;
      } else if (m.type === 'passenger') {
        iconHtml = `<div class="flex items-center justify-center">
          <div class="w-8 h-8 bg-blue-600/20 rounded-full flex items-center justify-center animate-pulse">
             <div class="w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div>
          </div>
        </div>`;
      } else if (m.type === 'destination') {
        iconHtml = `<div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-black rounded-xl flex items-center justify-center shadow-xl rotate-45 border-2 border-white">
             <div class="-rotate-45 text-white font-black text-[10px]">🏁</div>
          </div>
        </div>`;
      }

      const icon = L.divIcon({ className: 'custom-icon', html: iconHtml, iconSize: [42, 42], iconAnchor: [21, 21] });

      if (persistentMarkers.current.has(m.title)) {
        const existingMarker = persistentMarkers.current.get(m.title);
        existingMarker.setLatLng([m.lat, m.lng]);
        if (m.type === 'driver') existingMarker.setIcon(icon);
      } else {
        const newMarker = L.marker([m.lat, m.lng], { icon }).addTo(markerLayer.current);
        persistentMarkers.current.set(m.title, newMarker);
      }
    });

    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      leafletMap.current.fitBounds(bounds, { padding: [80, 80], animate: true });
    } else if (markers.length === 1) {
      leafletMap.current.panTo([markers[0].lat, markers[0].lng], { animate: true });
    }
  }, [markers, roadPath, isReady]);

  return (
    <div className="w-full h-full relative overflow-hidden bg-gray-100">
      <div ref={mapRef} className="absolute inset-0 z-0" />
    </div>
  );
};
