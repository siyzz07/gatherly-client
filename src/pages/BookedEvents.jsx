import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, ChevronRight, Clock, User as UserIcon, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const BookedEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        const fetchBookedEvents = async () => {
            if (!user) return;
            try {
                const token = sessionStorage.getItem('token');
                const config = token ? {
                    headers: { Authorization: `Bearer ${token}` }
                } : {};
                const res = await axios.get('http://localhost:5001/api/events/booked-events', config);
                setEvents(res.data.data || []);
                setLoading(false);
            } catch (err) {
                setError('Failed to fetch your tickets');
                setLoading(false);
            }
        };

        fetchBookedEvents();
    }, [user]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
            <div className="relative">
                <div className="w-16 h-16 border-2 border-white/5 rounded-full"></div>
                <div className="w-16 h-16 border-t-2 border-primary rounded-full animate-spin absolute top-0 left-0"></div>
            </div>
        </div>
    );

    return (
        <div className="pt-32 pb-24 bg-slate-950 min-h-screen px-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-6xl mx-auto space-y-16 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.4em]">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                        <span>Your Journey Log</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">Reservations.</h1>
                    <p className="text-white/20 font-bold italic text-sm uppercase tracking-widest leading-relaxed max-w-2xl">Review your upcoming curated intelligence exchanges and verified tickets.</p>
                </div>

                <div className="space-y-8">
                    {events.length === 0 ? (
                        <div className="p-20 bg-slate-900/60 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] text-center space-y-8 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                            <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto text-white/10 border border-white/5 shadow-inner">
                                <Ticket className="w-12 h-12" />
                            </div>
                            <div className="space-y-3">
                                <p className="text-white/40 font-black italic text-2xl uppercase tracking-tighter">Your itinerary is currently void.</p>
                                <p className="text-white/20 text-xs font-bold uppercase tracking-[0.2em]">Explore the global coordinate map to initialize your next experience.</p>
                            </div>
                            <Link to="/" className="inline-block bg-primary text-white px-12 py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] shadow-2xl shadow-primary/30 hover:bg-primary-hover hover:scale-[1.05] active:scale-95 transition-all italic">
                                Initialize Discovery
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {events.map((event) => (
                                <Link
                                    to={`/events/${event._id}`}
                                    key={event._id}
                                    className="group block bg-slate-900/60 backdrop-blur-3xl border border-white/5 p-8 rounded-[3rem] hover:border-primary/40 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] transition-all relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors"></div>
                                    
                                    <div className="flex gap-8 relative z-10">
                                        <div className="w-32 h-32 rounded-[2rem] overflow-hidden flex-shrink-0 bg-slate-900 border border-white/5 shadow-sm relative">
                                            {event.image ? (
                                                <img
                                                    src={event.image.startsWith('http') ? event.image : `http://localhost:5001/public/uploads/${event.image}`}
                                                    className="w-full h-full object-cover transition duration-1000 group-hover:scale-120 group-hover:rotate-3 opacity-60 group-hover:opacity-100"
                                                    alt={event.title}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-primary font-black text-4xl uppercase italic opacity-50">
                                                    {event.title.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 space-y-4 py-1">
                                            <div className="flex items-center gap-3">
                                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-accent bg-accent/5 px-4 py-1.5 rounded-full border border-accent/10">Verified Protocol</span>
                                            </div>
                                            <h3 className="text-2xl font-black text-white tracking-tighter uppercase italic truncate">{event.title}</h3>
 
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-3 text-white/40 text-[10px] font-bold uppercase tracking-widest italic">
                                                    <Calendar className="w-4 h-4 text-primary" />
                                                    {new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                                </div>
                                                <div className="flex items-center gap-3 text-white/40 text-[10px] font-bold uppercase tracking-widest italic">
                                                    <Clock className="w-4 h-4 text-accent" />
                                                    {new Date(event.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                        <div className="bg-primary/20 p-3 rounded-2xl text-primary border border-primary/20 backdrop-blur-md shadow-lg shadow-primary/20">
                                            <ChevronRight className="w-6 h-6" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookedEvents;
