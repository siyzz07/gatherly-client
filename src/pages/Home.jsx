import { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, CheckCircle2, Clock, ArrowRight, Search, Navigation, Compass, Activity } from 'lucide-react';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const createCustomIcon = (isBooked = false) => {
    const mainColor = isBooked ? '#10b981' : '#7c3aed';
    const glowColor = isBooked ? 'rgba(16, 185, 129, 0.3)' : 'rgba(124, 58, 237, 0.3)';

    return L.divIcon({
        className: 'custom-marker-container',
        html: `
            <div class="marker-root">
                <div class="marker-ring" style="border-color: ${mainColor}; background: ${glowColor}"></div>
                <div class="marker-core" style="background: ${mainColor}; box-shadow: 0 0 15px ${mainColor}80"></div>
                <div class="marker-shadow"></div>
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -16]
    });
};

function ChangeView({ center }) {
    const map = useMap();
    map.setView(center);
    return null;
}

const MapEventHandler = ({ onMapClick }) => {
    useMapEvents({
        click: () => onMapClick(),
    });
    return null;
};

const Home = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [position, setPosition] = useState([51.505, -0.09]);
    const [userLocation, setUserLocation] = useState(null);
    const { user } = useAuth();

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [scanActive, setScanActive] = useState(true);

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        if (!lat1 || !lon1 || !lat2 || !lon2) return null;
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c;
        return d.toFixed(1);
    };

    const createUserIcon = () => {
    return L.divIcon({
        className: 'user-marker',
        html: `
            <div class="user-beacon">
                <div class="beacon-wave"></div>
                <div class="beacon-wave delay-700"></div>
                <div class="beacon-dot"></div>
            </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
};

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coords = [pos.coords.latitude, pos.coords.longitude];
                setPosition(coords);
                setUserLocation(coords);
            },
            (err) => {
            }
        );

        const fetchEvents = async () => {
            try {
                const res = await axios.get('http://localhost:5001/api/events');
                setEvents(res.data.data);
                setLoading(false);
            } catch (err) {
                setError('Failed to fetch events');
                setLoading(false);
            }
        };

        fetchEvents();

        // Simulate periodic scanning
        const scanInterval = setInterval(() => {
            setScanActive(prev => !prev);
        }, 5000);
        return () => clearInterval(scanInterval);
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length > 2) {
                try {
                    const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}&limit=5`);
                    setSearchResults(response.data);
                } catch (err) {
                }
            } else {
                setSearchResults([]);
            }
        }, 1000);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!searchQuery) return;

        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}`);
            if (response.data.length > 0) {
                const first = response.data[0];
                setPosition([parseFloat(first.lat), parseFloat(first.lon)]);
                setSearchResults([]);
            }
        } catch (err) {
        }
    };

    const selectLocation = (lat, lon) => {
        setPosition([parseFloat(lat), parseFloat(lon)]);
        setSearchResults([]);
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 gap-4 overflow-hidden relative">
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-primary/20 animate-pulse"></div>
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-primary/20 animate-pulse"></div>
            <div className="relative z-10 space-y-8 flex flex-col items-center">
                <div className="relative">
                    <div className="w-24 h-24 border-2 border-primary/20 rounded-full"></div>
                    <div className="w-24 h-24 border-t-2 border-primary rounded-full animate-spin absolute top-0 left-0"></div>
                </div>
                <div className="text-center space-y-2">
                    <p className="text-white text-xs font-black uppercase tracking-[0.8em] italic animate-pulse">Establishing Uplink</p>
                    <p className="text-primary font-bold text-[8px] uppercase tracking-[0.4em] opacity-40">Scanning Global Coordinate Matrix</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="relative h-screen w-screen bg-background overflow-hidden flex font-sans">
            {/* Global Radar Effect Over Map */}
            <div className={`fixed inset-0 pointer-events-none z-[4000] border-[1px] border-primary/5 transition-opacity duration-1000 ${scanActive ? 'opacity-20' : 'opacity-5'}`}>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vmax] h-[150vmax] border-[1px] border-primary/10 rounded-full animate-[ping_10s_infinite]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vmax] h-[100vmax] border-[1px] border-primary/10 rounded-full animate-[ping_8s_infinite]"></div>
            </div>

            {/* Discovery Portal (Sidebar) */}
            <div className={`fixed lg:relative z-[6000] h-full transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) ${isSidebarOpen ? 'translate-x-0 w-full md:w-[520px]' : '-translate-x-full w-0'} pointer-events-none`}>
                <div className="h-full pointer-events-auto bg-slate-900/60 backdrop-blur-3xl border-r border-white/5 shadow-[20px_0_60px_rgba(0,0,0,0.5)] flex flex-col p-10 pt-24 space-y-10 relative overflow-hidden group/sidebar">
                    
                    {/* Data Overlays inside Sidebar */}
                    <div className="absolute top-0 right-0 p-4 opacity-10 font-mono text-[8px] space-y-1 pointer-events-none">
                        <div>REF: GATHERLY_CORE_V4</div>
                        <div>ENC: AES_256_GCM</div>
                        <div>LAT: {position[0].toFixed(4)}</div>
                        <div>LON: {position[1].toFixed(4)}</div>
                    </div>

                    {/* Terminal Search (MOVED TO TOP) */}
                    <div className="relative group/search">
                        <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                            <Search className="w-5 h-5 text-white/20 group-focus-within/search:text-primary transition-colors" />
                        </div>
                        <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/5 rounded-2xl py-5 pl-16 pr-6 text-white font-bold placeholder:text-white/10 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/10 transition-all shadow-inner uppercase tracking-wider text-xs"
                            placeholder="Find Coordinate Nodes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                        />
                        <button onClick={handleSearch} className="absolute inset-y-2 right-2 bg-primary text-white p-3 rounded-xl shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all group-hover/search:bg-primary-hover border border-white/20">
                            <ArrowRight className="w-5 h-5" />
                        </button>

                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-6 bg-slate-900/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] z-[7000] animate-in slide-in-from-top-6 duration-700">
                                <div className="p-6 bg-white/5 border-b border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Activity className="w-3 h-3 text-primary animate-pulse" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 italic">Coordinate Analysis</p>
                                    </div>
                                    <span className="text-[8px] font-bold text-white/10 uppercase tracking-[0.2em]">{searchResults.length} Nodes Found</span>
                                </div>
                                <div className="max-h-[400px] overflow-y-auto scrollbar-hide">
                                    {searchResults.map((result, idx) => {
                                        const names = result.display_name.split(',');
                                        const primary = names[0];
                                        const secondary = names.slice(1, 3).join(',').trim();
                                        
                                        return (
                                            <button
                                                key={result.place_id}
                                                onClick={() => selectLocation(result.lat, result.lon)}
                                                className="w-full text-left p-8 hover:bg-white/5 group transition-all border-b border-white/5 last:border-none flex items-center gap-8 relative overflow-hidden"
                                                style={{ animationDelay: `${idx * 100}ms` }}
                                            >
                                                {/* Selection Glow */}
                                                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl pointer-events-none"></div>
                                                
                                                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-primary transition-all border border-white/5 relative z-10 shrink-0">
                                                    <Compass className="w-6 h-6 text-primary group-hover:text-white transition-colors animate-spin-slow" />
                                                </div>
                                                
                                                <div className="flex-1 relative z-10 space-y-2 overflow-hidden">
                                                    <div className="flex items-center justify-between gap-4">
                                                        <span className="text-sm font-black uppercase italic tracking-wider text-slate-100 group-hover:text-white truncate block">{primary}</span>
                                                        <div className="hidden group-hover:flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></div>
                                                            <span className="text-[8px] font-black text-primary uppercase">Lock Node</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[10px] font-bold text-white/20 truncate block italic uppercase tracking-widest leading-none max-w-[200px]">{secondary}</span>
                                                        <span className="text-[8px] font-mono text-white/10 uppercase tracking-tighter">
                                                            {parseFloat(result.lat).toFixed(3)} / {parseFloat(result.lon).toFixed(3)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Dynamic HUD Header (COMPACTED) */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_15px_rgba(124,58,237,0.5)]"></div>
                            <span className="text-[9px] font-black text-primary uppercase tracking-[0.4em] italic">Live Intelligence</span>
                        </div>
                        <h1 className="text-5xl font-extrabold text-white tracking-tighter leading-none uppercase italic">
                            Local <br /> <span className="text-primary italic">Gatherings.</span>
                        </h1>
                    </div>

                    {/* Dynamic List */}
                    <div className="flex-1 overflow-y-auto pr-6 -mr-6 scrollbar-hide space-y-8 pb-12">
                        {events.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-8 opacity-20 py-20">
                                <div className="relative">
                                    <div className="w-20 h-20 border border-primary/50 rounded-full animate-ping absolute inset-0"></div>
                                    <div className="w-20 h-20 border border-white/10 rounded-full flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-white/40"><path d="M2 12h7m5 0h7M12 2v7m0 5v7"/></svg>
                                    </div>
                                </div>
                                <p className="text-xs font-black uppercase tracking-[0.6em] italic leading-loose max-w-[240px]">Deep Space Silence <br />awaiting network propagation.</p>
                            </div>
                        ) : (
                            events.map((event, idx) => {
                                const dist = userLocation ? calculateDistance(userLocation[0], userLocation[1], event.location.coordinates[1], event.location.coordinates[0]) : null;
                                return (
                                    <div 
                                        key={event._id}
                                        onClick={() => {
                                            setSelectedEvent(event);
                                            setPosition([event.location.coordinates[1], event.location.coordinates[0]]);
                                        }}
                                        className="group relative cursor-pointer animate-in fade-in slide-in-from-left-8 duration-700"
                                        style={{ animationDelay: `${idx * 150}ms` }}
                                    >
                                        <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                        <div className="relative bg-white/5 backdrop-blur-xl border border-white/5 rounded-[2.5rem] overflow-hidden hover:scale-[1.02] hover:-translate-y-2 transition-all duration-500 shadow-2xl">
                                            <div className="flex flex-col">
                                                <div className="h-48 overflow-hidden relative">
                                                    {event.image && event.image !== 'no-photo.jpg' ? (
                                                        <img 
                                                            src={event.image.startsWith('http') ? event.image : `http://localhost:5001/public/uploads/${event.image}`} 
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]" 
                                                            alt={event.title}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900"></div>
                                                    )}
                                                    <div className="absolute top-4 left-4">
                                                        <span className="bg-primary/90 text-white text-[8px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-md">
                                                            {event.category || 'Gathering'}
                                                        </span>
                                                    </div>
                                                    {dist && (
                                                        <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md text-white text-[8px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                                                            {dist}km
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-8 space-y-4">
                                                    <h3 className="text-xl font-black text-white uppercase italic tracking-tighter line-clamp-1 group-hover:text-primary transition-colors">{event.title}</h3>
                                                    <p className="text-white/40 text-xs font-bold italic line-clamp-2 uppercase tracking-widest leading-relaxed">
                                                        {event.address || "Classified Node Coordinate"}
                                                    </p>
                                                    <div className="pt-4 flex items-center justify-between border-t border-white/5">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-2 h-2 rounded-full bg-primary/30"></div>
                                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                                        </div>
                                                        <div className="opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-4 group-hover:translate-x-0">
                                                            <ArrowRight className="w-4 h-4 text-primary" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Sidebar Toggle (Floating Glass Key) */}
                <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="absolute top-1/2 -right-14 -translate-y-1/2 pointer-events-auto bg-slate-950/60 backdrop-blur-3xl border border-white/5 p-5 rounded-r-[2rem] text-primary hover:text-white hover:bg-primary transition-all shadow-[20px_0_40px_rgba(0,0,0,0.5)] lg:flex hidden group/toggle z-[5001]"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-md animate-pulse"></div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={`relative z-10 transition-transform duration-700 ease-out ${isSidebarOpen ? 'rotate-180' : ''}`}><path d="m9 18 6-6-6-6"></path></svg>
                    </div>
                </button>
            </div>

            {/* Main Interactive Map Architecture */}
            <div className="flex-1 relative z-0 overflow-hidden group/map-viewport">
                <MapContainer 
                    center={position} 
                    zoom={13} 
                    zoomControl={false} 
                    scrollWheelZoom={true} 
                    style={{ height: '100%', width: '100%', background: '#020617' }}
                    className="map-cinematic-correction"
                >
                    <ChangeView center={position} />
                    <MapEventHandler onMapClick={() => setSelectedEvent(null)} />
                    <TileLayer
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                        attribution='&copy; <a href="https://www.esri.com/">Esri</a>, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EBP, and the GIS User Community'
                    />
                    <TileLayer
                        url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                        attribution='&copy; GATHERLY HYBRID INTELLIGENCE'
                        opacity={0.8}
                    />

                    {events.map((event) => (
                        <Marker
                            key={event._id}
                            position={[event.location.coordinates[1], event.location.coordinates[0]]}
                            icon={createCustomIcon(user && event.attendees?.includes(user._id))}
                            eventHandlers={{
                                click: (e) => {
                                    L.DomEvent.stopPropagation(e);
                                    setSelectedEvent(event);
                                    setPosition([event.location.coordinates[1], event.location.coordinates[0]]);
                                }
                            }}
                        >
                            <Popup closeButton={false} className="custom-popup" offset={[0, -10]}>
                                <Link to={`/events/${event._id}`} className="block group/popup">
                                    <div className="p-2 space-y-4">
                                        <div className="w-56 h-36 rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl">
                                            {event.image && event.image !== 'no-photo.jpg' ? (
                                                <img src={event.image.startsWith('http') ? event.image : `http://localhost:5001/public/uploads/${event.image}`} alt={event.title} className="w-full h-full object-cover group-hover/popup:scale-125 transition-transform duration-[3s]" />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-primary via-surface to-accent"></div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                                            <div className="absolute bottom-4 left-4 right-4">
                                                <p className="text-[10px] font-black text-white uppercase italic tracking-tighter truncate leading-none mb-1">{event.title}</p>
                                                <p className="text-[6px] font-bold text-white/40 uppercase tracking-[0.3em] leading-none">Access Protocol 091</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between px-2 pb-1">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
                                                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary italic">Live Sync</span>
                                            </div>
                                            <div className="bg-white/10 p-1.5 rounded-lg group-hover/popup:bg-primary transition-colors">
                                                <ArrowRight className="w-3 h-3 text-white" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </Popup>
                        </Marker>
                    ))}

                    {userLocation && (
                        <Marker position={userLocation} icon={createUserIcon()}>
                            <Tooltip direction="top" className="!bg-accent !text-black !font-black !uppercase !italic !tracking-[0.3em] !rounded-xl !border-none !px-4 !py-2 !shadow-2xl !text-[8px]">Your position</Tooltip>
                        </Marker>
                    )}
                </MapContainer>

                {/* Ambient Overlays */}
                <div className="absolute inset-0 pointer-events-none z-[5000]">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,rgba(2,6,23,0.6)_100%)]"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none opacity-20"></div>
                    
                    {/* Floating HUD Controls */}
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center md:gap-14 gap-6 pointer-events-auto bg-slate-900/40 backdrop-blur-3xl border border-white/5 px-12 py-8 rounded-[3rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-12 duration-1000">
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-[8px] font-black uppercase tracking-[0.5em] text-white/20">Total Events</span>
                            <span className="text-3xl font-black text-white tracking-tighter italic leading-none">{events.length}</span>
                        </div>
                        {/* <div className="w-[1px] h-12 bg-white/5"></div> */}
                        {/* <div className="flex flex-col items-center gap-2">
                            <span className="text-[8px] font-black uppercase tracking-[0.5em] text-white/20">Global Hub</span>
                            <span className="text-3xl font-black text-primary tracking-tighter italic leading-none">V4.1</span>
                        </div> */}
                        {/* <div className="w-[1px] h-12 bg-white/5"></div> */}
                        {/* <div className="flex flex-col items-center gap-2 text-center">
                            <span className="text-[8px] font-black uppercase tracking-[0.5em] text-white/20">Uplink</span>
                            <div className="flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
                                <span className="text-3xl font-black text-green-500 tracking-tighter italic leading-none">ACT</span>
                            </div>
                        </div> */}
                    </div>
                </div>
            </div>

            {/* Event Cinematic Interface (Preview) */}
            {selectedEvent && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 lg:p-24 transition-all duration-700 pointer-events-none">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xl pointer-events-auto animate-in fade-in duration-700" onClick={() => setSelectedEvent(null)}></div>
                    <div className="relative w-full max-w-[1400px] h-full max-h-[900px] bg-slate-900/90 backdrop-blur-3xl rounded-[5rem] shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-white/5 overflow-hidden pointer-events-auto animate-in zoom-in-[0.9] fade-in duration-700">
                        
                        {/* Interactive HUD Patterns */}
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[150px] -mr-[250px] -mt-[250px] animate-pulse"></div>
                        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[150px] -ml-[250px] -mb-[250px] animate-pulse"></div>

                         <button 
                            onClick={() => setSelectedEvent(null)}
                            className="absolute top-12 right-12 z-50 bg-white/5 hover:bg-white/10 text-white/30 hover:text-white p-6 rounded-[2rem] border border-white/10 transition-all hover:scale-110 active:scale-95 group/close"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="group-hover/close:rotate-90 transition-transform duration-500"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>

                        <div className="flex flex-col lg:flex-row h-full">
                            {/* Graphic Component (Cinematic) */}
                            <div className="w-full lg:w-[48%] h-[35vh] lg:h-auto overflow-hidden relative group/hero">
                                {selectedEvent.image && selectedEvent.image !== 'no-photo.jpg' ? (
                                    <img src={selectedEvent.image.startsWith('http') ? selectedEvent.image : `http://localhost:5001/public/uploads/${selectedEvent.image}`} alt={selectedEvent.title} className="w-full h-full object-cover transition-transform duration-[10s] group-hover/hero:scale-125" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-primary via-surface to-accent flex items-center justify-center text-white text-[15rem] font-black italic">{selectedEvent.title[0]}</div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent"></div>
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,rgba(3,7,18,0.6)_100%)]"></div>
                                
                                <div className="absolute bottom-16 left-16 space-y-4">
                                    <div className="flex gap-4">
                                        <span className="bg-primary px-8 py-3 rounded-full text-[10px] font-black text-white uppercase tracking-[0.4em] shadow-3xl">Active Node</span>
                                        <span className="bg-white/10 backdrop-blur-3xl border border-white/20 text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.4em]">Signal Confirmed</span>
                                    </div>
                                    {userLocation && (
                                        <div className="flex items-center gap-4 bg-accent/20 border border-accent/30 text-accent px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.4em] animate-pulse max-w-fit">
                                            <Navigation className="w-3 h-3" />
                                            Proximity: {calculateDistance(userLocation[0], userLocation[1], selectedEvent.location.coordinates[1], selectedEvent.location.coordinates[0])}km
                                        </div>
                                    )}
                                    <div className="flex items-center gap-4 text-white/40 text-[8px] font-bold uppercase tracking-[0.8em] pl-2">
                                        <div className="w-[40px] h-[1px] bg-white/20"></div>
                                        <span>EST. HUB 09</span>
                                    </div>
                                </div>
                            </div>

                            {/* Data Component (High-Intelligence) */}
                            <div className="flex-1 p-16 lg:p-24 space-y-16 overflow-y-auto scrollbar-hide">
                                <div className="space-y-10">
                                    <div className="flex items-center gap-6 text-primary text-[12px] font-black uppercase tracking-[0.8em] italic">
                                        <div className="relative">
                                            <div className="w-3 h-3 rounded-full bg-primary animate-ping absolute inset-0"></div>
                                            <div className="w-3 h-3 rounded-full bg-primary relative z-10"></div>
                                        </div>
                                        <span>Signal Identity: AUTH_GATH_001</span>
                                    </div>
                                    <h3 className="text-7xl lg:text-9xl font-black text-white tracking-tight uppercase italic leading-[0.8] drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
                                        {selectedEvent.title}
                                    </h3>
                                    <p className="text-white/50 font-bold italic text-base lg:text-xl uppercase tracking-widest leading-relaxed max-w-2xl">
                                        {selectedEvent.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-y border-white/5 py-16">
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.6em]">Node Coordinates</p>
                                        <div className="flex items-start gap-4 p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <MapPin className="w-6 h-6 text-accent mt-1" />
                                            <p className="text-lg font-black text-white uppercase italic tracking-tighter leading-tight">{selectedEvent.address || "Encrypted Hub"}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.6em]">Temporal Offset</p>
                                        <div className="flex items-start gap-4 p-6 bg-white/5 rounded-3xl border border-white/5">
                                            <Clock className="w-6 h-6 text-primary mt-1" />
                                            <div>
                                                <p className="text-lg font-black text-white uppercase italic tracking-tighter leading-tight">{new Date(selectedEvent.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</p>
                                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">T-ZERO 14:00 HRS</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-8 pt-8">
                                    <Link 
                                        to={`/events/${selectedEvent._id}`}
                                        className="flex-1 bg-white text-black text-[14px] font-black uppercase tracking-[0.6em] py-8 rounded-[2.5rem] text-center hover:bg-primary hover:text-white hover:scale-[1.05] shadow-[0_30px_60px_rgba(0,0,0,0.4)] active:scale-95 transition-all duration-500 italic relative group/btn overflow-hidden"
                                    >
                                        <span className="relative z-10">Access Interface</span>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/10 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
                                    </Link>
                                    <button 
                                        onClick={() => setSelectedEvent(null)}
                                        className="flex-1 bg-white/5 border border-white/10 text-white/30 text-[14px] font-black uppercase tracking-[0.6em] py-8 rounded-[2.5rem] text-center hover:bg-white/10 hover:text-white transition-all italic active:scale-95"
                                    >
                                        Suspend Protocol
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;
