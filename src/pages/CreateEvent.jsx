import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Navigation } from 'lucide-react';


const createCustomIcon = () => {
    return L.divIcon({
        className: 'custom-marker-container',
        html: `<div style="
            background-color: #7c3aed; 
            width: 32px; 
            height: 32px; 
            border-radius: 12px; 
            border: 2px solid rgba(255,255,255,0.2); 
            box-shadow: 0 0 20px rgba(124, 58, 237, 0.6); 
            display: flex; 
            align-items: center; 
            justify-content: center;
            position: relative;
        ">
            <div style="background-color: white; width: 6px; height: 6px; border-radius: 50%;"></div>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
};

function LocationMarker({ position, setPosition }) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : (
        <Marker position={position} icon={createCustomIcon()}></Marker>
    );
}

function ChangeView({ center }) {
    const map = useMap();
    map.setView(center, map.getZoom());
    return null;
}


const CreateEvent = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [position, setPosition] = useState(null);
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [mapCenter, setMapCenter] = useState([51.505, -0.09]);

    const [submitted, setSubmitted] = useState(false);

    const navigate = useNavigate();

    const validateTitle = (value) => {
        if (!value.trim()) return 'Event title is required';
        if (value.trim().length < 3) return 'Title must be at least 3 characters';
        if (value.trim().length > 100) return 'Title must be under 100 characters';
        return '';
    };

    const validateDescription = (value) => {
        if (!value.trim()) return 'Description is required';
        if (value.trim().length < 10) return 'Description must be at least 10 characters';
        if (value.trim().length > 2000) return 'Description must be under 2000 characters';
        return '';
    };

    const validateDate = (value) => {
        if (!value) return 'Event date & time is required';
        if (new Date(value) <= new Date()) return 'Event date must be in the future';
        return '';
    };

    const validateLocation = (pos) => {
        if (!pos) return 'Please select a location on the map';
        return '';
    };

    const validateFile = (f) => {
        if (!f) return '';
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(f.type)) return 'Only JPG, PNG, GIF, or WebP images are allowed';
        if (f.size > 5 * 1024 * 1024) return 'Image must be smaller than 5MB';
        return '';
    };

    const validateField = (name, value) => {
        if (name === 'title') return validateTitle(value);
        if (name === 'description') return validateDescription(value);
        if (name === 'date') return validateDate(value);
        if (name === 'location') return validateLocation(value);
        if (name === 'file') return validateFile(value);
        return '';
    };

    const handleBlur = (name, value) => {
        setTouched(prev => ({ ...prev, [name]: true }));
        setFieldErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleFieldChange = (name, value, setter) => {
        setter(value);
        if (touched[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
        }
        if (error) setError('');
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0] || null;
        setFile(selectedFile);
        setTouched(prev => ({ ...prev, file: true }));
        setFieldErrors(prev => ({ ...prev, file: validateFile(selectedFile) }));
    };

    const isFormValid =
        !validateTitle(title) &&
        !validateDescription(description) &&
        !validateDate(date) &&
        !validateLocation(position) &&
        !validateFile(file);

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
        if (e) e.stopPropagation();
        if (!searchQuery) return;

        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}`);
            setSearchResults(response.data);
            if (response.data.length === 0) {
                setError('No results found');
            } else {
                setError('');
            }
        } catch (err) {
            setError('Failed to search location');
        }
    };

    const selectLocation = (lat, lon) => {
        const newPos = { lat: parseFloat(lat), lng: parseFloat(lon) };
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
        setPosition(newPos);
        setSearchResults([]);
        setTouched(prev => ({ ...prev, location: true }));
        setFieldErrors(prev => ({ ...prev, location: '' }));
    };

    const setPositionWithValidation = (latlng) => {
        setPosition(latlng);
        setTouched(prev => ({ ...prev, location: true }));
        setFieldErrors(prev => ({ ...prev, location: '' }));
    };

    const handleFetchLocation = () => {
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setMapCenter([pos.coords.latitude, pos.coords.longitude]);
                setPosition(newPos);
                setIsLocating(false);
            },
            () => {
                setError('Failed to retrieve current location');
                setIsLocating(false);
            }
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const errors = {
            title: validateTitle(title),
            description: validateDescription(description),
            date: validateDate(date),
            location: validateLocation(position),
            file: validateFile(file)
        };
        setFieldErrors(errors);
        setTouched({ title: true, description: true, date: true, location: true, file: true });

        if (Object.values(errors).some(err => err)) return;

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('date', date);
        formData.append('coordinates', JSON.stringify([position.lng, position.lat]));
        if (file) {
            formData.append('image', file);
        }

        try {
            setLoading(true);
            await axios.post('http://localhost:5001/api/events', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setLoading(false);
            setSubmitted(true);
        } catch (err) {
            setLoading(false);
            setError(err.response?.data?.error || 'Failed to create event');
        }
    };

    const [address, setAddress] = useState('');


    useEffect(() => {
        const fetchAddress = async () => {
            if (position) {
                try {
                    const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}`);
                    if (response.data && response.data.display_name) {
                        setAddress(response.data.display_name);
                    }
                } catch (err) {
                }
            }
        };

        if (position) {
            fetchAddress();
        }
    }, [position]);

    return (
        <div className="py-32 bg-slate-950 min-h-screen flex justify-center px-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]"></div>
            </div>

            {/* Success / Pending Approval Screen */}
            {submitted ? (
                <div className="flex items-center justify-center w-full max-w-2xl relative z-10">
                    <div className="bg-slate-900/60 backdrop-blur-3xl rounded-[3.5rem] border border-white/5 shadow-[0_40px_100px_rgba(0,0,0,0.5)] p-12 md:p-16 text-center space-y-8 w-full">
                        <div className="w-24 h-24 mx-auto bg-yellow-500/10 rounded-full flex items-center justify-center border border-yellow-500/20">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="space-y-3">
                            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase italic leading-none">Event Submitted!</h2>
                            <p className="text-white/30 font-bold italic text-sm uppercase tracking-widest leading-relaxed max-w-md mx-auto">
                                Your event has been submitted and is awaiting admin approval. You'll be notified once it's approved.
                            </p>
                        </div>
                        <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-2xl p-6 space-y-2">
                            <p className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.3em]">Status: Pending Review</p>
                            <p className="text-white/20 text-xs italic">An administrator will review your event before it goes live on the platform.</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                            <button
                                onClick={() => navigate('/')}
                                className="px-10 py-4 bg-white/5 text-white/60 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] border border-white/5 hover:bg-white/10 hover:scale-105 active:scale-95 transition-all"
                            >
                                Go Home
                            </button>
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-10 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                            >
                                View Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            ) : (

            <div className="bg-slate-900/60 backdrop-blur-3xl w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 rounded-[3.5rem] border border-white/5 shadow-[0_40px_100px_rgba(0,0,0,0.5)] relative z-10 p-8 md:p-12">
                <div className="space-y-10">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.5em]">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                            <span>Event Deployment</span>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">Publish Card.</h2>
                        <p className="text-white/20 font-bold italic text-sm uppercase tracking-widest leading-relaxed">Broadcast your experience to the global coordinate network.</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-5 rounded-2xl mb-4 text-[10px] font-bold uppercase tracking-widest shadow-lg animate-shake">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center px-1">
                                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20">Event Title</label>
                                <span className={`text-[10px] font-bold ${title.trim().length > 100 ? 'text-red-400' : 'text-white/10'}`}>{title.trim().length}/100</span>
                            </div>
                            <input
                                type="text"
                                className={`w-full bg-slate-900/40 border rounded-2xl p-5 text-white font-bold focus:outline-none focus:ring-2 transition-all placeholder:text-white/10 text-sm ${touched.title && fieldErrors.title ? 'border-red-500/50 focus:ring-red-500/20' : 'border-white/5 focus:ring-primary/40 focus:border-primary/40'}`}
                                placeholder="GATHERING IDENTIFIER..."
                                value={title}
                                onChange={(e) => handleFieldChange('title', e.target.value, setTitle)}
                                onBlur={() => handleBlur('title', title)}
                            />
                            {touched.title && fieldErrors.title && (
                                <p className="text-red-500 text-[10px] font-bold ml-1 uppercase tracking-widest">{fieldErrors.title}</p>
                            )}
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center px-1">
                                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20">Broadcasting Description</label>
                                <span className={`text-[10px] font-bold ${description.trim().length > 2000 ? 'text-red-400' : 'text-white/10'}`}>{description.trim().length}/2000</span>
                            </div>
                            <textarea
                                className={`w-full bg-slate-900/40 border rounded-2xl p-5 text-white font-medium focus:outline-none focus:ring-2 transition-all h-40 placeholder:text-white/10 resize-none text-sm leading-relaxed italic ${touched.description && fieldErrors.description ? 'border-red-500/50 focus:ring-red-500/20' : 'border-white/5 focus:ring-primary/40 focus:border-primary/40'}`}
                                placeholder="MISSION OBJECTIVES & DETAILS..."
                                value={description}
                                onChange={(e) => handleFieldChange('description', e.target.value, setDescription)}
                                onBlur={() => handleBlur('description', description)}
                            ></textarea>
                            {touched.description && fieldErrors.description && (
                                <p className="text-red-500 text-[10px] font-bold ml-1 uppercase tracking-widest">{fieldErrors.description}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 ml-1">Coordinate Date</label>
                                <input
                                    type="datetime-local"
                                    className={`w-full bg-slate-900/40 border rounded-2xl p-5 text-white font-bold focus:outline-none focus:ring-2 transition-all text-sm ${touched.date && fieldErrors.date ? 'border-red-500/50 focus:ring-red-500/20' : 'border-white/5 focus:ring-primary/40 focus:border-primary/40'}`}
                                    value={date}
                                    onChange={(e) => handleFieldChange('date', e.target.value, setDate)}
                                    onBlur={() => handleBlur('date', date)}
                                />
                                {touched.date && fieldErrors.date && (
                                    <p className="text-red-500 text-[10px] font-bold ml-1 uppercase tracking-widest">{fieldErrors.date}</p>
                                )}
                            </div>
                            <div className="space-y-3">
                                <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 ml-1">Visual Asset</label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        className={`w-full absolute inset-0 opacity-0 cursor-pointer z-10`}
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />
                                    <div className={`w-full bg-slate-900/40 border rounded-2xl p-5 text-white/20 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${touched.file && fieldErrors.file ? 'border-red-500/50' : 'border-white/5 group-hover:bg-slate-900/60'}`}>
                                        <div className="p-2 bg-slate-900 rounded-lg border border-white/5 shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                        </div>
                                        {file ? <span className="text-primary truncate">{file.name}</span> : <span>Upload Media</span>}
                                    </div>
                                </div>
                                {touched.file && fieldErrors.file && (
                                    <p className="text-red-500 text-[10px] font-bold ml-1 uppercase tracking-widest">{fieldErrors.file}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-white/20 ml-1">Geographic Result</label>
                            <div className={`w-full bg-slate-900/40 border rounded-2xl p-5 text-white font-bold text-[11px] min-h-[64px] flex items-center shadow-inner tracking-tight italic ${touched.location && fieldErrors.location ? 'border-red-500/50' : 'border-white/5'}`}>
                                {address || <span className="text-white/10 font-black uppercase italic">PINPOINT COORDINATE ON TERMINAL...</span>}
                            </div>
                            {touched.location && fieldErrors.location && (
                                <p className="text-red-500 text-[10px] font-bold ml-1 uppercase tracking-widest">{fieldErrors.location}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="w-full py-6 bg-primary text-white rounded-[2rem] font-black uppercase tracking-[0.4em] shadow-2xl shadow-primary/30 hover:bg-primary-hover hover:scale-[1.02] active:scale-95 transition-all duration-500 transform disabled:opacity-20 disabled:cursor-not-allowed text-xs italic"
                            disabled={loading || !isFormValid}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-4">
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    Synchronizing...
                                </span>
                            ) : 'Deploy Event'}
                        </button>
                    </form>
                </div>

                <div className="lg:h-full flex flex-col space-y-6">
                    <div className="flex-1 min-h-[500px] lg:min-h-0 rounded-[3rem] overflow-hidden border border-white/5 relative z-0 flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                        {/* Map Header Overlay */}
                        <div className="absolute top-8 left-8 right-8 z-[5000] flex gap-3">
                            <div className="flex-1 bg-slate-900/40 backdrop-blur-3xl rounded-3xl shadow-xl p-3 flex items-center gap-4 border border-white/5 focus-within:ring-2 focus-within:ring-primary/40 transition-all duration-500">
                                <div className="pl-4 text-primary">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    className="flex-1 bg-transparent border-none text-white text-sm focus:outline-none placeholder:text-white/10 font-black italic uppercase tracking-tight"
                                    placeholder="SEARCH COORDINATES..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                                />
                                <button type="button" onClick={handleSearch} className="bg-primary text-white rounded-2xl p-3 transition-all shadow-xl shadow-primary/20 hover:bg-primary-hover active:scale-90">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </button>
                            </div>
                            
                            <button 
                                type="button"
                                onClick={handleFetchLocation}
                                disabled={isLocating}
                                className={`bg-slate-900/60 backdrop-blur-3xl text-primary border border-white/5 rounded-3xl px-6 flex items-center justify-center transition-all hover:bg-slate-900/80 active:scale-95 group shadow-xl ${isLocating ? 'animate-pulse opacity-50' : ''}`}
                                title="Uplink My Position"
                            >
                                <Navigation className={`w-5 h-5 ${isLocating ? 'animate-spin' : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform'}`} />
                            </button>

                             {searchResults.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-4 bg-slate-900/80 border border-white/5 rounded-3xl max-h-64 overflow-y-auto w-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-2 animate-in fade-in slide-in-from-top-4 duration-300 backdrop-blur-3xl">
                                    {searchResults.map((result) => (
                                        <div
                                            key={result.place_id}
                                            className="p-5 hover:bg-white/5 rounded-2xl cursor-pointer text-xs font-black border-b border-white/5 last:border-none text-white/20 hover:text-white transition flex items-center gap-4 uppercase italic tracking-widest"
                                            onClick={() => selectLocation(result.lat, result.lon)}
                                        >
                                            <div className="p-3 bg-primary/5 rounded-xl text-primary">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                            </div>
                                            <span className="truncate">{result.display_name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex-1 relative">
                            <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%', minHeight: '400px', background: '#020617' }} zoomControl={false}>
                                <ChangeView center={mapCenter} />
                                 <TileLayer
                                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                    attribution='&copy; Esri'
                                />
                                <TileLayer
                                    url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                                    opacity={0.6}
                                />
                                <LocationMarker position={position} setPosition={setPositionWithValidation} />
                            </MapContainer>
                        </div>
                        <div className="bg-slate-900 border-t border-white/5 p-6 text-center">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse italic">Engage map to define coordinates</p>
                        </div>
                    </div>
                </div>
            </div>
            )}
        </div>
    );
};


export default CreateEvent;
