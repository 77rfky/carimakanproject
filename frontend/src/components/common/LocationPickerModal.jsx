import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { MapPin, X, Navigation, CheckCircle } from 'lucide-react';
import Button from './Button';
import toast from 'react-hot-toast';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks and marker moving
const MapEvents = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position ? <Marker position={position} /> : null;
};

const MapResizer = () => {
  const map = useMap();
  useEffect(() => {
    // Fix leaflet tile rendering issue when inside a framer-motion modal
    const timeout = setTimeout(() => {
      map.invalidateSize();
    }, 400);
    return () => clearTimeout(timeout);
  }, [map]);
  return null;
};

const LocationPickerModal = ({ isOpen, onClose, onSelectLocation }) => {
  // Default to Jakarta center
  const defaultPos = { lat: -6.2088, lng: 106.8456 };
  const [position, setPosition] = useState(defaultPos);
  const [addressData, setAddressData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      // Try to get user's current location on open
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setPosition(currentPos);
          },
          (err) => {
            console.log("GPS Denied or Error:", err);
          }
        );
      }
    }
  }, [isOpen]);

  // Fetch address from Nominatim whenever position changes
  useEffect(() => {
    if (position) {
      const fetchAddress = async () => {
        setIsLoading(true);
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}&zoom=18&addressdetails=1`, {
            headers: { 'Accept-Language': 'id-ID' }
          });
          const data = await res.json();
          if (data && data.address) {
            setAddressData(data);
          }
        } catch (error) {
          console.error("Geocoding error:", error);
        } finally {
          setIsLoading(false);
        }
      };
      // Add a small debounce to not spam the API while dragging (although we use click for now)
      const timeoutId = setTimeout(fetchAddress, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [position]);

  const handleConfirm = () => {
    if (addressData) {
      const addr = addressData.address;
      const city = addr.city || addr.town || addr.village || addr.county || '';
      const postalCode = addr.postcode || '';
      const fullAddress = addressData.display_name || '';
      
      onSelectLocation({
        lat: position.lat,
        lng: position.lng,
        city,
        postalCode,
        address: fullAddress,
      });
      onClose();
    } else {
      toast.error("Sedang memuat alamat, tunggu sebentar...");
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(currentPos);
          if (mapRef.current) {
            mapRef.current.flyTo(currentPos, 16);
          }
        },
        (err) => {
          toast.error("Tidak dapat mengakses GPS.");
          setIsLoading(false);
        }
      );
    } else {
      toast.error("GPS tidak didukung di perangkat ini.");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Pilih Lokasi dari Peta
            </h3>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Map Container */}
          <div className="relative h-80 bg-gray-100 w-full z-0">
            <MapContainer 
              center={position} 
              zoom={15} 
              style={{ height: '100%', width: '100%' }}
              ref={mapRef}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <MapEvents position={position} setPosition={setPosition} />
              <MapResizer />
            </MapContainer>
            
            {/* Find my location button */}
            <button 
              onClick={handleGetCurrentLocation}
              className="absolute bottom-4 right-4 z-[400] bg-white p-3 rounded-xl shadow-lg border border-gray-100 text-gray-700 hover:text-emerald-600 transition-colors"
              title="Lokasi Saat Ini"
            >
              <Navigation className="w-5 h-5" />
            </button>
            
            {/* Overlay instruction */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md text-xs font-semibold text-gray-700 border border-gray-200">
              Geser peta atau klik lokasi restoran Anda
            </div>
          </div>

          {/* Details & Actions */}
          <div className="p-5 flex flex-col gap-4">
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <p className="text-xs font-bold text-emerald-800 mb-1">Alamat Terdeteksi:</p>
              <div className="text-sm text-gray-700 min-h-[40px] flex items-center">
                {isLoading ? (
                  <span className="text-emerald-600 animate-pulse">Mencari alamat...</span>
                ) : (
                  addressData?.display_name || "Belum ada lokasi yang dipilih."
                )}
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl">
                Batal
              </Button>
              <Button 
                type="button" 
                onClick={handleConfirm}
                disabled={isLoading || !addressData}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold border-0 shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
              >
                Gunakan Lokasi Ini <CheckCircle className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LocationPickerModal;
