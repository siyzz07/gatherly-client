import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, loading: authLoading } = useAuth();

    useEffect(() => {
        if (authLoading || !user) return;

        const fetchUsers = async () => {
            try {
                const res = await axios.get('http://localhost:5001/api/auth/users');
                setUsers(res.data.data);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [user, authLoading]);

    const handleApprove = async (id) => {
        try {
            await axios.put(`http://localhost:5001/api/auth/users/${id}/approve`);
            setUsers(users.map(u => u._id === id ? { ...u, role: 'organizer', isVerified: true, organizerRequested: false } : u));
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

            <div className="max-w-6xl mx-auto space-y-20 relative z-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-primary text-[10px] font-bold uppercase tracking-[0.5em]">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-lg shadow-primary/20"></div>
                        <span>Central Intelligence</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase italic leading-none">Admin Console.</h1>
                    <p className="text-white/20 font-bold italic text-sm uppercase tracking-widest leading-relaxed">System-wide oversight. Manage verified curators and network population.</p>
                </div>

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
                                                        onClick={() => handleApprove(u._id)}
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
        </div>
    );
};

export default AdminDashboard;
