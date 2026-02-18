import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../context/AuthContext';
import { Calendar, User as UserIcon, MapPin, ChevronLeft, ArrowRight, ShieldCheck, Navigation, Activity, Clock, Users, Shield, Globe, ExternalLink } from 'lucide-react';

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

const EventDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [rvspStatus, setRsvpStatus] = useState('');
    const [userLocation, setUserLocation] = useState(null);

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

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLocation([pos.coords.latitude, pos.coords.longitude]);
            },
            (err) => console.error(err)
        );

        const fetchEvent = async () => {
            try {
                const res = await axios.get(`http://localhost:5001/api/events/${id}`);
                setEvent(res.data.data);
                setLoading(false);
            } catch (err) {
                setError('Event not found');
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    const handleRSVP = async () => {
        if (!user) {
            alert('Authentication Required. Please login to RSVP.');
            return;
        }
        try {
            await axios.put(`http://localhost:5001/api/events/${id}/rsvp`);
            setRsvpStatus('Reservation successful! We will see you there.');
            alert('Success! You have officially booked this event. Your ticket is now active.');
            const res = await axios.get(`http://localhost:5001/api/events/${id}`);
            setEvent(res.data.data);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'RSVP failed';
            setRsvpStatus(errorMsg);
            alert(`Booking Error: ${errorMsg}`);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
            <div className="relative">
                <div className="w-16 h-16 border-2 border-white/5 rounded-full"></div>
                <div className="w-16 h-16 border-t-2 border-primary rounded-full animate-spin absolute top-0 left-0"></div>
            </div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-red-500/10 text-red-500 rounded-3xl flex items-center justify-center mx-auto text-4xl font-black border border-red-500/20 shadow-2xl shadow-red-500/5">!</div>
                <div className="space-y-2">
                    <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic leading-none">{error}</h2>
                    <p className="text-white/20 font-bold uppercase tracking-widest text-[10px]">Invalid or expired gathering identifier.</p>
                </div>
                <Link to="/" className="inline-flex items-center gap-3 text-white/40 hover:text-white transition-all font-black uppercase tracking-[0.2em] text-[10px] group">
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span>Return to safety</span>
                </Link>
            </div>
        </div>
    );

    return (
        <div className="bg-slate-950 min-h-screen relative font-sans text-white selection:bg-primary/30 scroll-smooth">
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[150px] animate-pulse"></div>
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent/5 rounded-full blur-[150px] animate-pulse transition-all duration-[10s]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,transparent_0,rgba(2,6,23,0.8)_100%)]"></div>
            </div>

            {/* Systematic HUD Overlays */}
            <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden opacity-20">
                <div className="absolute top-10 left-10 font-mono text-[8px] space-y-1 text-primary">
                    <div>OBJECT_ID: {event._id.toUpperCase()}</div>
                    <div>COORDS: {event.location.coordinates[1]}, {event.location.coordinates[0]}</div>
                    <div>STATUS: ACTIVE_GATHERING</div>
                </div>
                <div className="absolute bottom-10 right-10 font-mono text-[8px] space-y-1 text-accent text-right">
                    <div>REF: GATHERLY_CORE_X1</div>
                    <div>TIMESTAMP: {new Date().getTime()}</div>
                    <div>ENCRYPTION: AES_256_ACTIVE</div>
                </div>
            </div>

            {/* Cinematic Hero */}
            <div className="relative h-[90vh] w-full overflow-hidden group/hero">
                <img
                    src={event.image.startsWith('http') ? event.image : `http://localhost:5001/public/uploads/${event.image}`}
                    alt={event.title}
                    className="w-full h-full object-cover scale-110 group-hover/hero:scale-100 transition-transform duration-[10s] ease-out brightness-50"
                />
                
                {/* Image Scan Effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent h-20 w-full -translate-y-full animate-[scan_8s_linear_infinite] pointer-events-none"></div>
                
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
                <div className="absolute inset-0 bg-[rgba(2,6,23,0.3)] backdrop-brightness-75"></div>

                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-24 space-y-10">
                    <div className="flex flex-wrap items-center gap-4 animate-in slide-in-from-left duration-700">
                        <span className="bg-primary/20 backdrop-blur-3xl border border-primary/30 text-primary text-[10px] font-black px-8 py-3 rounded-full uppercase tracking-[0.4em] shadow-[0_0_30px_rgba(124,58,237,0.3)]">
                            {event.organizer.role === 'organizer' ? 'Official Deployment' : 'Community Node'}
                        </span>
                        <div className="flex items-center gap-3 px-6 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] text-white/40 italic">
                            <Activity className="w-3 h-3 text-green-500 animate-pulse" />
                            Live Protocol
                        </div>
                        {userLocation && (
                            <div className="flex items-center gap-3 px-6 py-3 bg-accent/10 backdrop-blur-xl border border-accent/20 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-accent animate-pulse">
                                <Navigation className="w-3 h-3" />
                                Proximity: {calculateDistance(userLocation[0], userLocation[1], event.location.coordinates[1], event.location.coordinates[0])}km
                            </div>
                        )}
                    </div>
                    
                    <div className="space-y-4 max-w-6xl">
                        <h1 className="text-7xl md:text-[12rem] font-black text-white tracking-[12.5px] uppercase italic leading-[0.85] animate-in slide-in-from-bottom duration-1000">
                            {event.title}
                            <span className="text-primary animate-pulse">.</span>
                        </h1>
                        <div className="flex items-center gap-8 pt-6">
                            <div className="h-[2px] w-48 bg-gradient-to-r from-primary to-transparent"></div>
                            <p className="text-white/20 font-black uppercase tracking-[0.6em] text-[10px] italic">Accessing Gathering Data Structure...</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-6 md:px-24 -mt-32 relative z-20 pb-48">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">

                    {/* Main Content Hub */}
                    <div className="lg:col-span-8 space-y-16">
                        {/* Primary Intel Card */}
                        <div className="bg-slate-900/40 backdrop-blur-3xl rounded-[4rem] p-10 md:p-20 border border-white/5 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8)] relative group/main">
                            <div className="absolute -top-10 -left-10 w-20 h-20 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover/main:opacity-100 transition-opacity duration-1000"></div>
                            
                            <div className="space-y-20 relative z-10">
                                {/* Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-[1px] bg-primary/30"></div>
                                            <p className="text-[10px] uppercase font-black text-primary tracking-[0.4em] italic">Temporal Data</p>
                                        </div>
                                        <div className="flex gap-8 group/item">
                                            <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center text-primary group-hover/item:bg-primary group-hover/item:text-white transition-all duration-700 shadow-[0_10px_30px_rgba(0,0,0,0.3)] group-hover/item:scale-110">
                                                <Calendar className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-4">
                                                <h4 className="text-4xl font-extrabold text-white uppercase italic leading-none tracking-tighter">
                                                    {new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })}
                                                </h4>
                                                <div className="flex items-center gap-3">
                                                    <Clock className="w-4 h-4 text-primary" />
                                                    <p className="text-sm font-bold text-white/40 italic uppercase tracking-widest">Commences at {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-[1px] bg-accent/30"></div>
                                            <p className="text-[10px] uppercase font-black text-accent tracking-[0.4em] italic">Geospatial Link</p>
                                        </div>
                                        <a 
                                            href={`https://www.google.com/maps/search/?api=1&query=${event.location.coordinates[1]},${event.location.coordinates[0]}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex gap-8 group/item cursor-pointer"
                                        >
                                            <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center text-accent group-hover/item:bg-accent group-hover/item:text-white transition-all duration-700 shadow-[0_10px_30px_rgba(0,0,0,0.3)] group-hover/item:scale-110">
                                                <Navigation className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-4 flex-1 overflow-hidden">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-4xl font-extrabold text-white uppercase italic leading-none tracking-tighter truncate max-w-[200px]">
                                                        {event.address || "Live Hub"}
                                                    </h4>
                                                    {userLocation && (
                                                        <span className="text-[10px] font-black bg-accent/10 text-accent px-4 py-1.5 rounded-full uppercase tracking-widest border border-accent/20 animate-pulse">
                                                            {calculateDistance(userLocation[0], userLocation[1], event.location.coordinates[1], event.location.coordinates[0])}km
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-accent group-hover/item:text-white transition-colors">
                                                    <Globe className="w-4 h-4" />
                                                    <p className="text-sm font-bold opacity-40 italic uppercase tracking-widest">Open Satellite Intel</p>
                                                </div>
                                            </div>
                                        </a>
                                    </div>
                                </div>

                                {/* Narrative Section */}
                                <div className="space-y-12 pt-20 border-t border-white/5">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary group-hover/main:animate-bounce">
                                            <Activity className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] uppercase font-black text-primary tracking-[0.5em]">Executive Narrative</p>
                                            <div className="h-[2px] w-24 bg-primary/30"></div>
                                        </div>
                                    </div>
                                    <p className="text-3xl md:text-5xl text-white/60 font-black leading-[1.3] italic tracking-tight">
                                        {event.description}
                                    </p>
                                </div>

                                {/* Architect Section */}
                                <div className="pt-20 border-t border-white/5">
                                    <div className="bg-white/5 rounded-[3rem] p-10 flex flex-col md:flex-row items-center gap-12 border border-white/10 group/profile">
                                        <div className="relative">
                                            <div className="w-24 h-24 rounded-full bg-slate-900 border-2 border-primary overflow-hidden shadow-[0_0_30px_rgba(124,58,237,0.4)]">
                                                <div className="w-full h-full flex items-center justify-center text-primary text-3xl font-black">
                                                    {event.organizer.name.charAt(0)}
                                                </div>
                                            </div>
                                            <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-full border-4 border-slate-950">
                                                <ShieldCheck className="w-4 h-4" />
                                            </div>
                                        </div>
                                        <div className="text-center md:text-left space-y-4">
                                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 italic">Gathering Architect</p>
                                            <h5 className="text-4xl font-black text-white uppercase italic tracking-tighter">{event.organizer.name}</h5>
                                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                                <span className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                                                    Verified Professional
                                                </span>
                                                <span className="flex items-center gap-2 text-[10px] font-bold text-white/20 uppercase tracking-widest italic group-hover/profile:text-white/40 transition-colors">
                                                    <Users className="w-3 h-3" />
                                                    Hosted 12 Gatherings
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tactical Visualization Map */}
                        <div className="bg-slate-900/40 backdrop-blur-3xl rounded-[4rem] p-10 md:p-16 border border-white/5 shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8)] space-y-12 relative overflow-hidden group/map-container">
                            <div className="absolute top-0 right-0 p-8 opacity-5 font-mono text-[80px] pointer-events-none italic">MAP_TACTICAL</div>
                            
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 relative z-10">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="p-4 bg-accent/20 rounded-2xl text-accent border border-accent/30 shadow-[0_0_20px_rgba(244,63,94,0.2)]">
                                            <MapPin className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-accent">Geospatial Destination</p>
                                            <h3 className="text-5xl font-black text-white tracking-tighter uppercase italic">Target Locale.</h3>
                                        </div>
                                    </div>
                                    <p className="text-white/30 font-bold text-sm uppercase tracking-[0.2em] italic max-w-xl leading-relaxed">
                                        {event.address || "Visualizing real-time coordinate node for the destination hub."}
                                    </p>
                                </div>
                                <a 
                                    href={`https://www.google.com/maps/search/?api=1&query=${event.location.coordinates[1]},${event.location.coordinates[0]}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-10 py-5 bg-white/5 hover:bg-white text-white hover:text-slate-950 font-black uppercase tracking-[0.3em] text-[10px] rounded-2xl border border-white/10 transition-all duration-500 shadow-2xl flex items-center gap-4 group/map-btn"
                                >
                                    Launch Satellite Maps
                                    <ExternalLink className="w-4 h-4 group-hover/map-btn:translate-x-1 transition-transform" />
                                </a>
                            </div>

                            <div className="h-[600px] w-full rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 relative z-0 group/map">
                                <MapContainer
                                    center={[event.location.coordinates[1], event.location.coordinates[0]]}
                                    zoom={15}
                                    style={{ height: '100%', width: '100%', background: '#020617' }}
                                    dragging={true}
                                    scrollWheelZoom={false}
                                    zoomControl={false}
                                    className="map-cinematic-correction"
                                >
                                    <TileLayer
                                        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                        attribution='&copy; Esri'
                                    />
                                    <TileLayer
                                        url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                                        opacity={0.6}
                                    />
                                    {event && (
                                        <Marker position={[event.location.coordinates[1], event.location.coordinates[0]]} icon={createCustomIcon(user && event.attendees.includes(user._id))}>
                                            <Popup>{event.title}</Popup>
                                        </Marker>
                                    )}
                                    {userLocation && (
                                        <>
                                            <Marker position={userLocation} icon={createUserIcon()}>
                                                <Tooltip direction="top" className="!bg-accent !text-black !font-black !uppercase !italic !tracking-[0.3em] !rounded-xl !border-none !px-4 !py-2 !shadow-2xl !text-[8px]">Subject Signature</Tooltip>
                                            </Marker>
                                            <Polyline 
                                                positions={[userLocation, [event.location.coordinates[1], event.location.coordinates[0]]]} 
                                                color="#7c3aed" 
                                                weight={2} 
                                                dashArray="10, 20" 
                                                opacity={0.6}
                                            >
                                                <Tooltip permanent direction="center" className="!bg-primary/20 !backdrop-blur-3xl !text-white !font-black !uppercase !italic !tracking-[0.5em] !rounded-full !border !border-white/10 !px-8 !py-4 !shadow-[0_0_50px_rgba(124,58,237,0.3)] !text-[12px]">
                                                    {calculateDistance(userLocation[0], userLocation[1], event.location.coordinates[1], event.location.coordinates[0])}km 
                                                </Tooltip>
                                            </Polyline>
                                        </>
                                    )}
                                </MapContainer>
                            </div>
                        </div>
                    </div>

                    {/* Sticky Control Panel (Sidebar) */}
                    <div className="lg:col-span-4 space-y-12 lg:sticky lg:top-32 animate-in fade-in slide-in-from-right duration-1000">
                        {/* Attendance Monitor */}
                        <div className="bg-slate-900/40 backdrop-blur-3xl rounded-[4rem] p-12 border border-white/5 shadow-2xl relative overflow-hidden group/status">
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-30"></div>
                            
                            <div className="space-y-12 relative z-10">
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em] italic">Live Attendance Monitor</p>
                                    <div className="flex items-baseline gap-6">
                                        <span className="text-8xl font-black text-white tracking-tighter italic animate-pulse">{event.attendees.length}</span>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] block">Nodes Synced</span>
                                            <div className="flex -space-x-3">
                                                {[1,2,3,4].map(i => (
                                                    <div key={i} className={`w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-white/20 overflow-hidden`}>
                                                        {i === 4 ? `+${event.attendees.length - 3}` : <UserIcon className="w-3 h-3" />}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {rvspStatus && (
                                    <div className={`p-8 rounded-[2rem] text-[10px] font-black text-center uppercase tracking-[0.3em] leading-relaxed shadow-lg border animate-in zoom-in duration-500 ${rvspStatus.includes('success') ? 'bg-green-500/10 text-green-500 border-green-500/20 shadow-green-500/5' : 'bg-red-500/10 text-red-500 border-red-500/20 shadow-red-500/5'}`}>
                                        <div className="flex items-center justify-center gap-3 mb-2">
                                            <div className={`w-2 h-2 rounded-full animate-ping ${rvspStatus.includes('success') ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                            SYST_MSG
                                        </div>
                                        {rvspStatus}
                                    </div>
                                )}

                                <div className="pt-8 border-t border-white/5">
                                    {/* Action Buttons with Advanced States */}
                                    {user && event.organizer._id === user._id ? (
                                        <Link to="/organizer" className="w-full py-8 bg-white/5 hover:bg-white/10 text-white rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[10px] border border-white/10 flex items-center justify-center gap-4 italic transition-all shadow-xl group/btn">
                                            <Activity className="w-4 h-4 text-primary animate-pulse" />
                                            Manage Broadcast
                                        </Link>
                                    ) : user && user.role === 'admin' ? (
                                        <div className="w-full py-8 bg-primary/10 text-primary rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[10px] border border-primary/30 flex items-center justify-center gap-4 italic shadow-[0_0_30px_rgba(124,58,237,0.2)]">
                                            <Shield className="w-4 h-4 animate-spin-slow" />
                                            Overseer Access
                                        </div>
                                    ) : user && event.attendees.includes(user._id) ? (
                                        <div className="w-full py-8 bg-green-500 text-white rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[10px] shadow-[0_20px_60px_rgba(34,197,94,0.3)] flex items-center justify-center gap-4 italic border-t-2 border-white/20 animate-in slide-in-from-top-4">
                                            <ShieldCheck className="w-5 h-5" />
                                            Ticket Authenticated
                                        </div>
                                    ) : (
                                        <button
                                            onClick={handleRSVP}
                                            className="w-full py-8 bg-primary text-white rounded-[2.5rem] font-black uppercase tracking-[0.5em] text-[11px] shadow-[0_30px_70px_rgba(124,58,237,0.4)] hover:bg-primary-hover hover:scale-[1.03] active:scale-95 transition-all duration-700 flex items-center justify-center gap-4 group/rsvp overflow-hidden relative"
                                        >
                                            <span className="relative z-10 flex items-center gap-4 italic">
                                                Initialize Access
                                                <ArrowRight className="w-5 h-5 group-hover/rsvp:translate-x-3 transition-transform duration-700" />
                                            </span>
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/rsvp:translate-x-full transition-transform duration-1000"></div>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                         {/* Side Protocol Card */}
                        <div className="p-12 border border-white/5 rounded-[4rem] bg-slate-900/40 space-y-12 backdrop-blur-3xl shadow-2xl relative overflow-hidden group/protocol">
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl opacity-50 group-hover/protocol:scale-150 transition-transform duration-1000"></div>
                            
                            <div className="space-y-4 relative z-10">
                                <div className="flex items-center gap-3">
                                    <Shield className="w-4 h-4 text-accent" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.6em] text-white/30">Security Layers</h4>
                                </div>
                                <div className="h-[2px] w-20 bg-accent/30"></div>
                            </div>

                            <div className="space-y-8 relative z-10">
                                <div className="flex gap-6 items-start translate-x-0 hover:translate-x-2 transition-transform duration-500">
                                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shadow-[0_0_10px_rgba(124,58,237,0.8)]"></div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest italic leading-relaxed">Proof of Identity required for hub entry.</p>
                                        <p className="text-[8px] font-bold text-white/10 uppercase tracking-widest leading-relaxed">PROTOCOL_0x44</p>
                                    </div>
                                </div>
                                <div className="flex gap-6 items-start translate-x-0 hover:translate-x-2 transition-transform duration-500 delay-75">
                                    <div className="w-2 h-2 rounded-full bg-accent mt-2 shadow-[0_0_10px_rgba(244,63,94,0.8)]"></div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest italic leading-relaxed">End-to-end encrypted coordinate exchange.</p>
                                        <p className="text-[8px] font-bold text-white/10 uppercase tracking-widest leading-relaxed">GEO_SYNC_SSL</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default EventDetails;
