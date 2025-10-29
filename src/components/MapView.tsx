import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapViewProps {
  onLocationSelect?: (lat: number, lng: number) => void;
  reports?: Array<{
    id: string;
    latitude: number;
    longitude: number;
    type: string;
    status: string;
    description: string;
  }>;
  interactive?: boolean;
}

export const MapView = ({ onLocationSelect, reports = [], interactive = true }: MapViewProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([51.505, -0.09], 13);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Try to get user's current location
    if (navigator.geolocation && interactive) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          map.setView([latitude, longitude], 15);
          
          // Add a marker for current location
          L.marker([latitude, longitude])
            .addTo(map)
            .bindPopup("Your Location")
            .openPopup();
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }

    // Handle map clicks for location selection
    if (interactive && onLocationSelect) {
      map.on("click", (e) => {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update markers when reports change
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add new markers
    reports.forEach((report) => {
      if (!mapRef.current) return;

      const color = 
        report.status === 'Resolved' ? '#22c55e' :
        report.status === 'In Progress' ? '#3b82f6' :
        '#ef4444';

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="
          width: 30px;
          height: 30px;
          background-color: ${color};
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([report.latitude, report.longitude], { icon })
        .addTo(mapRef.current)
        .bindPopup(`
          <div style="min-width: 200px;">
            <h3 style="font-weight: bold; margin-bottom: 8px;">${report.type}</h3>
            <p style="margin-bottom: 4px;"><strong>Status:</strong> ${report.status}</p>
            <p style="margin-bottom: 4px;">${report.description}</p>
          </div>
        `);

      markersRef.current.push(marker);
    });

    // Fit map to show all markers if there are any
    if (reports.length > 0) {
      const group = L.featureGroup(markersRef.current);
      mapRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [reports]);

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-full rounded-lg overflow-hidden shadow-lg border border-border"
      style={{ minHeight: '400px' }}
    />
  );
};