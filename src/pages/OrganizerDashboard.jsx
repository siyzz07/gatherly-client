import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Users, MapPin, Eye, Trash2, Edit3, ChevronRight, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const OrganizerDashboard = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        const fetchMyEvents = async () => {
            if (!user) return;

            try {
                setLoading(true);
                const token = sessionStorage.getItem('token');
                const config = token ? {
                    headers: { Authorization: `Bearer ${token}` }
                } : {};

                const res = await axios.get('http://localhost:5001/api/events/my-events', config);
                setEvents(res.data.data || []);
                setLoading(false);
            } catch (err) {
                setError('Failed to fetch your events');
                setLoading(false);
            }
        };

        fetchMyEvents();
    }, [user]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this event? This action cannot be undone.')) return;
        try {
            await axios.delete(`http://localhost:5001/api/events/${id}`);
            setEvents(events.filter(event => event._id !== id));
            if (selectedEvent?._id === id) setSelectedEvent(null);
        } catch (err) {
            alert('Failed to delete event');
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

    return (
        <div className="pt-32 pb-24 bg-slate-950 min-h-screen px-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-7xl mx-auto space-y-16 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.4em]">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                            <span>Curator Workspace</span>
                        </div>
                        <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">Organizer Console.</h1>
                        <p className="text-white/20 font-bold italic text-sm uppercase tracking-widest leading-relaxed max-w-2xl">
                            Managing intelligence for: <span className="text-primary">{user?.email}</span>
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/create-event" className="bg-primary text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-primary/30 hover:bg-primary-hover hover:scale-[1.05] active:scale-95 transition-all italic">
                            Deploy New Protocol
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    <div className="lg:col-span-7 space-y-8">
                        <div className="flex justify-between items-center px-2">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Active Portfolios ({events.length})</h2>
                        </div>

                        {events.length === 0 ? (
                            <div className="p-20 bg-slate-900/60 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] text-center space-y-8 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                                <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto text-white/10 border border-white/5">
                                    <Calendar className="w-12 h-12" />
                                </div>
                                <div className="space-y-3">
                                    <p className="text-white/40 font-black italic text-2xl uppercase tracking-tighter">You haven't hosted any events yet.</p>
                                    <Link to="/create-event" className="inline-block text-primary font-black text-xs uppercase tracking-widest hover:text-white transition-colors">Begin your first journey</Link>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {events.map((event) => (
                                    <div
                                        key={event._id}
                                        onClick={() => setSelectedEvent(event)}
                                        className={`group relative p-8 bg-slate-900/60 backdrop-blur-3xl border rounded-[3rem] transition-all cursor-pointer ${selectedEvent?._id === event._id ? 'border-primary/50 shadow-[0_20px_80px_-20px_rgba(0,0,0,0.5)] scale-[1.02]' : 'border-white/5 hover:border-white/10 hover:bg-slate-900/80'}`}
                                    >
                                        <div className="flex gap-8 items-center">
                                            <div className="w-28 h-28 rounded-[2.5rem] overflow-hidden flex-shrink-0 bg-slate-900 border border-white/5 shadow-inner relative">
                                                {event.image ? (
                                                    <img
                                                        src={event.image.startsWith('http') ? event.image : `http://localhost:5001/public/uploads/${event.image}`}
                                                        className={`w-full h-full object-cover transition-all duration-1000 opacity-60 group-hover:opacity-100 ${selectedEvent?._id === event.id ? 'opacity-100 scale-110' : 'grayscale group-hover:grayscale-0'}`}
                                                        alt={event.title}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-primary font-black text-4xl uppercase italic opacity-50">
                                                        {event.title.charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 py-2">
                                                <div className="flex items-center gap-3 mb-2">
                                                    {event.status === 'approved' && (
                                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-500 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">✓ Approved</span>
                                                    )}
                                                    {event.status === 'pending' && (
                                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-yellow-500 bg-yellow-500/5 px-3 py-1 rounded-full border border-yellow-500/10 animate-pulse">⏳ Pending Approval</span>
                                                    )}
                                                    {event.status === 'rejected' && (
                                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-red-500 bg-red-500/5 px-3 py-1 rounded-full border border-red-500/10">✕ Rejected</span>
                                                    )}
                                                    {!event.status && (
                                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-accent bg-accent/5 px-3 py-1 rounded-full border border-accent/10">Operational</span>
                                                    )}
                                                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">
                                                        {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </span>
                                                </div>
                                                <h3 className="text-2xl font-black text-white tracking-tighter uppercase italic truncate">{event.title}</h3>
                                                {event.status === 'rejected' && event.rejectionReason && (
                                                    <p className="text-red-400/60 text-xs italic mt-2 truncate">Reason: {event.rejectionReason}</p>
                                                )}
                                                <div className="flex items-center justify-between mt-6 border-t border-white/5 pt-6">
                                                    <div className="flex items-center gap-6">
                                                        <div className="flex items-center gap-2 text-white/40 text-[10px] font-bold uppercase tracking-widest italic">
                                                            <Users className="w-4 h-4 text-primary" />
                                                            {event.attendees.length} Verified
                                                        </div>
                                                        <div className="flex items-center gap-2 text-white/40 text-[10px] font-bold uppercase tracking-widest italic">
                                                            <MapPin className="w-4 h-4 text-accent" />
                                                            Geo-tagged
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="absolute top-8 right-8 flex gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(event._id); }}
                                                className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl border border-red-500/20 transition-all shadow-lg"
                                                title="Cancel Protocol"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-5 sticky top-32">
                        {selectedEvent ? (
                            <div className="bg-slate-900/80 backdrop-blur-3xl rounded-[3.5rem] p-10 shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-white/5 text-white space-y-12 animate-in fade-in zoom-in-95 duration-500">
                                <div className="space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-primary text-[9px] font-black uppercase tracking-[0.3em]">
                                                <Eye className="w-4 h-4" />
                                                <span>Protocol Insights</span>
                                            </div>
                                            <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-tight text-white">{selectedEvent.title}</h2>
                                        </div>
                                        <Link to={`/events/${selectedEvent._id}`} className="p-4 bg-white/5 hover:bg-primary/10 rounded-2xl border border-white/5 transition-all group">
                                            <ChevronRight className="w-6 h-6 text-primary group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                    <p className="text-sm font-bold text-white/40 italic leading-relaxed uppercase tracking-wider line-clamp-3">
                                        {selectedEvent.description}
                                    </p>
                                </div>

                                <div className="space-y-8">
                                    <div className="flex justify-between items-end border-b border-white/5 pb-6">
                                        <div className="space-y-1">
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Guest Manifest</h4>
                                            <p className="text-3xl font-black text-white italic tracking-tighter">{selectedEvent.attendees.length} <span className="text-sm text-primary uppercase ml-1">Confirmed</span></p>
                                        </div>
                                    </div>

                                    <div className="max-h-[450px] overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                                        {selectedEvent.attendees.length === 0 ? (
                                            <div className="py-20 text-center bg-white/5 rounded-[2.5rem] border border-white/5 border-dashed">
                                                <p className="text-xs font-black text-white/10 uppercase italic tracking-widest">No registrations detected.</p>
                                            </div>
                                        ) : (
                                            selectedEvent.attendees.map((attendee) => (
                                                <div key={attendee._id} className="flex items-center gap-5 p-5 bg-white/5 hover:bg-white/10 rounded-[2.5rem] border border-white/5 transition-all group/item shadow-sm">
                                                    <div className="w-14 h-14 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary font-black text-xl group-hover/item:bg-primary group-hover/item:text-white transition-all">
                                                        {attendee.name.charAt(0)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-lg font-black text-white uppercase italic truncate tracking-tight">{attendee.name}</p>
                                                        <p className="text-[10px] font-bold text-white/20 truncate uppercase tracking-widest">{attendee.email}</p>
                                                    </div>
                                                    <div className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse shadow-[0_0_15px_rgba(56,189,248,0.2)]"></div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                             <div className="h-[600px] border-2 border-dashed border-white/5 rounded-[4rem] bg-white/5 flex items-center justify-center p-16 text-center">
                                <div className="space-y-6">
                                    <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto text-white/10 border border-white/5">
                                        <UserIcon className="w-10 h-10" />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-white/20 font-black italic text-lg uppercase tracking-tighter leading-tight">Sync portfolio module <br /> to extract guest intelligence.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrganizerDashboard;
