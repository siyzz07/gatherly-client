import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, LogOut, PlusCircle, Shield, LayoutDashboard, Sparkles, Clock } from 'lucide-react';
import axios from 'axios';

const Navbar = () => {
    const { user, logout, refreshUser } = useAuth();
    const [requesting, setRequesting] = useState(false);

    const handleRequestOrganizer = async () => {
        try {
            setRequesting(true);
            await axios.put('http://localhost:5001/api/auth/request-organizer');
            await refreshUser();
        } catch (err) {
        } finally {
            setRequesting(false);
        }
    };

    return (
        <nav className="fixed top-6 left-6 right-6 md:left-12 md:right-12 bg-slate-900/60 backdrop-blur-2xl border border-white/5 rounded-[2rem] z-[5000] px-8 py-4 flex justify-between items-center shadow-[0_20px_60px_rgba(0,0,0,0.5)] transition-all duration-300">
            <Link to="/" className="flex items-center gap-4 active:scale-95 transition-transform group">
                <div className="bg-primary p-2.5 rounded-2xl shadow-lg shadow-primary/20 group-hover:rotate-12 transition-all duration-500">
                    <MapPin className="w-6 h-6 text-white" />
                </div>
                <div className="flex flex-col">
                    <span className="text-xl font-bold tracking-tight text-white leading-none">GATHERLY</span>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">Connect Locally</span>
                </div>
            </Link>
 
            <div className="flex items-center gap-8 md:gap-12">
                <Link to="/" className="hidden sm:block text-sm font-bold text-white/40 hover:text-white transition-all tracking-wider uppercase">
                    Explore
                </Link>
 
                {user && user.role !== 'admin' && (
                    <Link to="/booked-events" className="hidden sm:block text-sm font-bold text-white/40 hover:text-white transition-all tracking-wider uppercase">
                        Tickets
                    </Link>
                )}
 
                {user ? (
                    <div className="flex items-center gap-6">
                        {user.role === 'organizer' && user.isVerified && (
                            <div className="flex items-center gap-3">
                                <Link to="/dashboard" className="hidden lg:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-all">
                                    <LayoutDashboard className="w-4 h-4" />
                                    <span>Dashboard</span>
                                </Link>
                                <Link to="/create-event" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white bg-primary px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
                                    <PlusCircle className="w-4 h-4" />
                                    <span>Create Event</span>
                                </Link>
                            </div>
                        )}
 
                        {user.role === 'user' && !user.organizerRequested && (
                            <button
                                onClick={handleRequestOrganizer}
                                disabled={requesting}
                                className="hidden sm:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white bg-white/5 hover:bg-white/10 border border-white/5 px-6 py-3 rounded-xl transition-all disabled:opacity-50"
                            >
                                <Sparkles className="w-4 h-4 text-primary" />
                                <span>{requesting ? 'Processing...' : 'Become Organizer'}</span>
                            </button>
                        )}
 
                        {user.role === 'user' && user.organizerRequested && (
                            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-accent bg-accent/5 border border-accent/20 px-6 py-3 rounded-xl">
                                <Clock className="w-4 h-4" />
                                <span>Pending Approval</span>
                            </div>
                        )}
 
                        {user.role === 'admin' && (
                            <Link to="/admin" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white bg-white/5 hover:bg-white/10 border border-white/5 px-6 py-3 rounded-xl shadow-sm transition-all">
                                <Shield className="w-4 h-4 text-primary" />
                                <span>Admin Panel</span>
                            </Link>
                        )}
 
                        <div className="flex items-center gap-4 pl-6 border-l border-white/10">
                            <div className="text-right hidden lg:block">
                                <p className="text-[9px] uppercase tracking-widest text-white/20 font-bold mb-0.5">Welcome back</p>
                                <p className="text-sm font-bold text-white truncate max-w-[120px]">{user.name.split(' ')[0]}</p>
                            </div>
                            <button onClick={logout} className="p-3 rounded-xl bg-white/5 hover:bg-red-500/10 text-white/20 hover:text-red-500 border border-white/5 transition-all outline-none" title="Logout">
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="text-sm font-bold text-white uppercase tracking-wider hover:text-primary transition-all px-4">Login</Link>
                        <Link to="/register" className="px-8 py-3.5 rounded-2xl bg-primary text-white text-xs font-bold shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest">
                            Join Now
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
