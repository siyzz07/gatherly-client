import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [pendingEvents, setPendingEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [activeTab, setActiveTab] = useState('events'); // 'events' or 'users'
    const { user, loading: authLoading } = useAuth();

    useEffect(() => {
        if (authLoading || !user) return;

        const fetchData = async () => {
            try {
                const [usersRes, eventsRes] = await Promise.all([
                    axios.get('http://localhost:5001/api/auth/users'),
                    axios.get('http://localhost:5001/api/events/pending')
                ]);
                setUsers(usersRes.data.data);
                setPendingEvents(eventsRes.data.data);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchData();
    }, [user, authLoading]);

    const handleApproveUser = async (id) => {
        try {
            await axios.put(`http://localhost:5001/api/auth/users/${id}/approve`);
            setUsers(users.map(u => u._id === id ? { ...u, role: 'organizer', isVerified: true, organizerRequested: false } : u));
        } catch (err) {
        }
    };

    const handleApproveEvent = async (id) => {
        try {
            await axios.put(`http://localhost:5001/api/events/${id}/approve`);
            setPendingEvents(pendingEvents.filter(e => e._id !== id));
        } catch (err) {
        }
    };

    const handleRejectEvent = async (id) => {
        try {
            await axios.put(`http://localhost:5001/api/events/${id}/reject`, {
                reason: rejectReason
            });
            setPendingEvents(pendingEvents.filter(e => e._id !== id));
            setRejectingId(null);
            setRejectReason('');
        } catch (err) {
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

    if (user.role !== 'admin') return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
            <div className="bg-slate-900/60 backdrop-blur-3xl p-16 rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-white/5 text-center max-w-lg w-full animate-in zoom-in duration-500">
                <div className="text-red-500 text-7xl font-black mb-8 drop-shadow-[0_0_20px_rgba(239,68,68,0.2)]">✕</div>
                <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic mb-4 leading-none">Security Breach</h2>
                <p className="text-white/20 font-bold uppercase tracking-widest text-[10px]">Unauthorized access detected. Incident logged.</p>
                <button onClick={() => window.location.href = '/'} className="mt-12 bg-primary text-white px-10 py-4 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Terminate Link</button>
            </div>
        </div>
    );

    const pendingRequests = users.filter(u =>
        (u.organizerRequested && u.role === 'user') ||
        (u.role === 'organizer' && !u.isVerified)
    );
    const organizers = users.filter(u => u.role === 'organizer' && u.isVerified);
    const regularUsers = users.filter(u => u.role === 'user' && !u.organizerRequested);

    return (
        <div className="pt-32 pb-24 bg-slate-950 min-h-screen px-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-6xl mx-auto space-y-12 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.5em]">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                        <span>Central Intelligence</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">Admin Console.</h1>
                    <p className="text-white/20 font-bold italic text-sm uppercase tracking-widest leading-relaxed">System-wide oversight. Manage events and network population.</p>
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-4">
                    <button
                        onClick={() => setActiveTab('events')}
                        className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'events' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-white/5 text-white/30 hover:bg-white/10 border border-white/5'}`}
                    >
                        Event Approvals {pendingEvents.length > 0 && <span className="ml-2 bg-yellow-500 text-black px-2 py-0.5 rounded-full text-[9px]">{pendingEvents.length}</span>}
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'users' ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-white/5 text-white/30 hover:bg-white/10 border border-white/5'}`}
                    >
                        User Management {pendingRequests.length > 0 && <span className="ml-2 bg-yellow-500 text-black px-2 py-0.5 rounded-full text-[9px]">{pendingRequests.length}</span>}
                    </button>
                </div>

                {/* ============================== */}
                {/* EVENTS TAB */}
                {/* ============================== */}
                {activeTab === 'events' && (
                    <div className="space-y-20">
                        {/* Pending Events */}
                        {pendingEvents.length > 0 ? (
                            <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500 ml-4 flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse shadow-[0_0_15px_rgba(234,179,8,0.2)]"></div>
                                    Pending Event Approvals ({pendingEvents.length})
                                </h3>
                                <div className="grid gap-6">
                                    {pendingEvents.map(event => (
                                        <div key={event._id} className="bg-slate-900/60 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] p-8 md:p-10 transition-all hover:border-yellow-500/20">
                                            <div className="flex flex-col lg:flex-row lg:items-start gap-8">
                                                {/* Event Image */}
                                                {event.image && event.image !== 'no-photo.jpg' && (
                                                    <div className="w-full lg:w-48 h-36 rounded-2xl overflow-hidden flex-shrink-0 border border-white/5">
                                                        <img src={`http://localhost:5001/${event.image}`} alt={event.title} className="w-full h-full object-cover" />
                                                    </div>
                                                )}

                                                {/* Event Details */}
                                                <div className="flex-1 space-y-4">
                                                    <div>
                                                        <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter leading-none mb-2">{event.title}</h4>
                                                        <p className="text-white/30 text-sm italic leading-relaxed line-clamp-2">{event.description}</p>
                                                    </div>
                                                    <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-widest">
                                                        <span className="text-primary flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                                                            {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                                                        </span>
                                                        <span className="text-white/20 flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                                                            By {event.organizer?.name || 'Unknown'}
                                                        </span>
                                                        <span className="text-white/10 flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-white/10"></div>
                                                            {event.organizer?.email || ''}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="flex flex-col gap-3 flex-shrink-0">
                                                    <button
                                                        onClick={() => handleApproveEvent(event._id)}
                                                        className="bg-emerald-500 text-white px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-2xl shadow-emerald-500/20 hover:scale-105 active:scale-95 italic"
                                                    >
                                                        ✓ Approve
                                                    </button>
                                                    {rejectingId === event._id ? (
                                                        <div className="space-y-3">
                                                            <textarea
                                                                value={rejectReason}
                                                                onChange={(e) => setRejectReason(e.target.value)}
                                                                placeholder="REASON FOR REJECTION..."
                                                                className="w-full bg-slate-900/40 border border-red-500/30 rounded-xl p-3 text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/40 resize-none h-20 placeholder:text-white/10 italic"
                                                            />
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => handleRejectEvent(event._id)}
                                                                    className="flex-1 bg-red-500 text-white px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] transition-all hover:scale-105 active:scale-95"
                                                                >
                                                                    Confirm
                                                                </button>
                                                                <button
                                                                    onClick={() => { setRejectingId(null); setRejectReason(''); }}
                                                                    className="flex-1 bg-white/5 text-white/40 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] transition-all hover:bg-white/10 border border-white/5"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => setRejectingId(event._id)}
                                                            className="bg-red-500/10 text-red-500 border border-red-500/20 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:bg-red-500/20 hover:scale-105 active:scale-95 italic"
                                                        >
                                                            ✕ Reject
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-slate-900/60 backdrop-blur-3xl rounded-[3.5rem] border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] p-20 text-center">
                                <div className="text-emerald-500 text-5xl mb-6">✓</div>
                                <p className="text-white/20 font-black uppercase italic tracking-widest text-xs">All events have been reviewed. No pending approvals.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* ============================== */}
                {/* USERS TAB */}
                {/* ============================== */}
                {activeTab === 'users' && (
                    <div className="space-y-20">
                        {/* Pending User Requests */}
                        {pendingRequests.length > 0 && (
                            <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500 ml-4 flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse shadow-[0_0_15px_rgba(234,179,8,0.2)]"></div>
                                    Pending Deployments ({pendingRequests.length})
                                </h3>
                                <div className="bg-slate-900/60 backdrop-blur-3xl rounded-[3.5rem] border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-yellow-500/10 text-yellow-500">
                                                    <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Subject</th>
                                                    <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Identifier</th>
                                                    <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Timestamp</th>
                                                    <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic text-center">Protocol</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {pendingRequests.map(u => (
                                                    <tr key={u._id} className="hover:bg-yellow-500/5 transition-colors group">
                                                        <td className="p-8">
                                                            <p className="font-black text-white uppercase italic tracking-tighter text-lg leading-none">{u.name}</p>
                                                        </td>
                                                        <td className="p-8 text-white/20 font-bold text-xs uppercase tracking-widest">{u.email}</td>
                                                        <td className="p-8 text-white/10 text-[10px] font-black uppercase tracking-widest">
                                                            {new Date(u.createdAt).toLocaleDateString()}
                                                        </td>
                                                        <td className="p-8 text-center">
                                                            <button
                                                                onClick={() => handleApproveUser(u._id)}
                                                                className="bg-yellow-500 text-black px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-2xl shadow-yellow-500/20 hover:scale-105 active:scale-95 italic"
                                                            >
                                                                Verify
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Verified Organizers */}
                        <div className="space-y-8">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary ml-4 flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_15px_rgba(139,92,246,0.5)]"></div>
                                Verified Curators ({organizers.length})
                            </h3>
                            <div className="bg-slate-900/60 backdrop-blur-3xl rounded-[3.5rem] border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-white/5 text-white/20">
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Professional</th>
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Access Portal</th>
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] italic">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {organizers.length > 0 ? organizers.map(u => (
                                                <tr key={u._id} className="hover:bg-white/5 transition-colors group">
                                                    <td className="p-8">
                                                        <p className="font-black text-white uppercase italic tracking-tighter text-lg leading-none group-hover:text-primary transition-colors">{u.name}</p>
                                                    </td>
                                                    <td className="p-8 text-white/20 font-bold text-xs uppercase tracking-widest">{u.email}</td>
                                                    <td className="p-8">
                                                        <span className="flex items-center gap-3 text-primary text-[10px] font-black uppercase tracking-[0.3em] italic">
                                                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                                                            Operational
                                                        </span>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="3" className="p-20 text-center text-white/10 font-black uppercase italic tracking-widest text-xs">No active protocols detected.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Regular Users */}
                        <div className="space-y-8">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 ml-4 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-white/10"></div>
                                Network Base ({regularUsers.length})
                            </h3>
                            <div className="bg-white/5 backdrop-blur-3xl rounded-[3.5rem] border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.2)] overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-white/5">
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] text-white/20 italic">Citizen</th>
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] text-white/20 italic">Identifier</th>
                                                <th className="p-8 font-black uppercase tracking-[0.3em] text-[10px] text-white/20 italic">Sync Date</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {regularUsers.length > 0 ? regularUsers.map(u => (
                                                <tr key={u._id} className="hover:bg-white/5 transition-colors">
                                                    <td className="p-8">
                                                        <p className="font-bold text-white uppercase italic tracking-widest text-sm">{u.name}</p>
                                                    </td>
                                                    <td className="p-8 text-white/20 font-bold text-xs uppercase tracking-widest">{u.email}</td>
                                                    <td className="p-8 text-white/10 text-[10px] font-black uppercase tracking-widest italic">
                                                        {new Date(u.createdAt).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="3" className="p-20 text-center text-white/10 font-black uppercase italic tracking-widest text-xs">Network baseline at zero.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
