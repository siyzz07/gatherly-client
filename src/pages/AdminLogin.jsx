import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Lock, Terminal, ArrowRight, Eye, EyeOff, AlertTriangle } from 'lucide-react';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const { login, error, setError } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsAuthenticating(true);
        
        try {
            const success = await login(email, password);
            if (success) {
                navigate('/admin');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsAuthenticating(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Cybernetic Background Elements */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-0 left-1/4 w-[1px] h-full bg-primary/10"></div>
                <div className="absolute top-0 right-1/4 w-[1px] h-full bg-primary/10"></div>
                <div className="absolute top-1/3 left-0 w-full h-[1px] bg-primary/10"></div>
                <div className="absolute bottom-1/3 left-0 w-full h-[1px] bg-primary/10"></div>
                
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] animate-pulse delay-700"></div>
            </div>

            {/* Terminal Container */}
            <div className="w-full max-w-xl relative z-10 animate-in fade-in zoom-in-95 duration-700">
                {/* Header HUD */}
                <div className="bg-slate-900/80 backdrop-blur-3xl border-x border-t border-white/5 rounded-t-[2.5rem] p-10 flex justify-between items-center shadow-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                            <Shield className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-white tracking-widest uppercase italic leading-none">ROOT_ACCESS</h1>
                            <p className="text-[8px] font-bold text-primary uppercase tracking-[0.4em] mt-1">Admin Protocol v4.1.0</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500/20"></div>
                        <div className="w-2 h-2 rounded-full bg-yellow-500/20"></div>
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="bg-slate-950/40 backdrop-blur-3xl border border-white/5 rounded-b-[2.5rem] p-10 lg:p-14 space-y-12 shadow-2xl relative overflow-hidden">
                    {/* Scanner Line Effect */}
                    <div className="absolute inset-x-0 h-[2px] bg-primary/10 top-0 animate-[scan_4s_linear_infinite] pointer-events-none"></div>

                    <div className="space-y-6">
                        <div className="flex items-center gap-3 text-red-500/60 font-mono text-[9px] uppercase tracking-[0.3em]">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Restricted Area: Unauthorized Access Prohibited</span>
                        </div>
                        <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">System Authentication.</h2>
                    </div>

                    {error && (
                        <div className="bg-red-500/5 border border-red-500/20 p-5 rounded-2xl flex items-center gap-4 animate-shake">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
                                <Lock className="w-5 h-5 text-red-500" />
                            </div>
                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest leading-relaxed">
                                {error}
                            </p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 text-[9px] font-black text-white/20 uppercase tracking-[0.4em] ml-2">
                                <Terminal className="w-3 h-3" />
                                Administrator ID
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
                                className="w-full bg-slate-900 border border-white/5 rounded-2xl p-5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-white/5"
                                placeholder="ADMIN@GATHERLY.SYS"
                            />
                        </div>

                        <div className="space-y-3 relative">
                            <label className="flex items-center gap-2 text-[9px] font-black text-white/20 uppercase tracking-[0.4em] ml-2">
                                <Lock className="w-3 h-3" />
                                Security Token
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); if (error) setError(null); }}
                                    className="w-full bg-slate-900 border border-white/5 rounded-2xl p-5 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 transition-all placeholder:text-white/5"
                                    placeholder="••••••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-6 top-1/2 -translate-y-1/2 text-white/10 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isAuthenticating}
                            className="w-full py-6 bg-primary hover:bg-primary-hover text-white rounded-2xl font-black uppercase tracking-[0.4em] text-[10px] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all duration-500 group relative overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3 italic">
                                {isAuthenticating ? 'Decrypting...' : 'Initiate Override'}
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        </button>
                    </form>

                    <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                        <Link to="/login" className="text-[9px] font-bold text-white/20 hover:text-primary uppercase tracking-[0.2em] transition-colors italic">
                            Standard User Login
                        </Link>
                        <div className="flex items-center gap-2 text-[8px] font-mono text-white/10 uppercase">
                            <div className="w-1.5 h-1.5 rounded-full bg-white/10"></div>
                            Secure Tunnel Connected
                        </div>
                    </div>
                </div>

                {/* Footer HUD */}
                <div className="mt-8 flex justify-center gap-12 opacity-20 pointer-events-none">
                    <div className="flex flex-col items-center">
                        <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white">Encryption</span>
                        <span className="text-[10px] font-mono text-primary italic">AES_GCM_256</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white">Status</span>
                        <span className="text-[10px] font-mono text-green-500 italic">GATE_OPEN</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-[7px] font-black uppercase tracking-[0.4em] text-white">Uplink</span>
                        <span className="text-[10px] font-mono text-primary italic">STABLE</span>
                    </div>
                </div>
            </div>
            
            <style jsx>{`
                @keyframes scan {
                    0% { transform: translateY(0); opacity: 0; }
                    50% { opacity: 1; }
                    100% { transform: translateY(400px); opacity: 0; }
                }
            `}</style>
        </div>
    );
};

export default AdminLogin;
