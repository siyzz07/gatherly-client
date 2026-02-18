import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});

    const { register, googleLogin, error, setError } = useAuth();
    const navigate = useNavigate();

    const handleGoogleLogin = async (idToken) => {
        const success = await googleLogin(idToken);
        if (success) {
            navigate('/');
        }
    };

    const validateName = (value) => {
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        if (value.trim().length > 50) return 'Name must be under 50 characters';
        return '';
    };

    const validateEmail = (value) => {
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
        return '';
    };

    const validatePassword = (value) => {
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        if (!/[A-Z]/.test(value)) return 'Must include at least one uppercase letter';
        if (!/[0-9]/.test(value)) return 'Must include at least one number';
        return '';
    };

    const validateConfirmPassword = (value) => {
        if (!value) return 'Please confirm your password';
        if (value !== password) return 'Passwords do not match';
        return '';
    };

    const validateField = (fieldName, value) => {
        if (fieldName === 'name') return validateName(value);
        if (fieldName === 'email') return validateEmail(value);
        if (fieldName === 'password') return validatePassword(value);
        if (fieldName === 'confirmPassword') return validateConfirmPassword(value);
        return '';
    };

    const handleBlur = (fieldName, value) => {
        setTouched(prev => ({ ...prev, [fieldName]: true }));
        setFieldErrors(prev => ({ ...prev, [fieldName]: validateField(fieldName, value) }));
    };

    const handleChange = (fieldName, value, setter) => {
        setter(value);
        if (touched[fieldName]) {
            setFieldErrors(prev => ({ ...prev, [fieldName]: validateField(fieldName, value) }));
        }
        if (fieldName === 'password' && touched.confirmPassword) {
            setFieldErrors(prev => ({ ...prev, confirmPassword: confirmPassword && value !== confirmPassword ? 'Passwords do not match' : '' }));
        }
        if (error) setError(null);
    };

    const isFormValid =
        !validateName(name) &&
        !validateEmail(email) &&
        !validatePassword(password) &&
        !validateConfirmPassword(confirmPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = {
            name: validateName(name),
            email: validateEmail(email),
            password: validatePassword(password),
            confirmPassword: validateConfirmPassword(confirmPassword)
        };
        setFieldErrors(errors);
        setTouched({ name: true, email: true, password: true, confirmPassword: true });

        if (Object.values(errors).some(err => err)) return;

        const success = await register({ name, email, password });
        if (success) {
            navigate('/');
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-950 overflow-hidden relative">
            {/* Animated Background Glows */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse delay-700"></div>
            </div>

            <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden">
                <div className="absolute inset-0 bg-slate-900">
                    <img 
                        src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=2070" 
                        className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                        alt="Event Registration"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-transparent to-transparent"></div>
                </div>

                <div className="relative z-10 w-full h-full flex flex-col justify-end p-24">
                    <div className="space-y-6">
                        <div className="bg-white/5 border border-white/5 backdrop-blur-md px-6 py-2 rounded-full inline-block">
                            <span className="text-[10px] font-bold text-accent uppercase tracking-[0.4em]">Global Membership</span>
                        </div>
                        <h2 className="text-7xl font-extrabold text-white tracking-tighter leading-[0.85] uppercase italic">
                            Create Your <br /> <span className="text-primary italic">Identity.</span>
                        </h2>
                        <p className="text-white/40 font-bold uppercase tracking-[0.2em] text-sm leading-relaxed max-w-sm italic">
                            Unlock unrestricted access to the premier network for local events.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-24 relative z-10 overflow-y-auto">
                <div className="w-full max-w-md space-y-10 py-12">
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-4 active:scale-95 transition-transform group mb-8">
                            {/* <div className="bg-primary p-2.5 rounded-2xl shadow-lg shadow-primary/20 group-hover:rotate-12 transition-all duration-500">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-white"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 1.6-4.9"></path><path d="M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"></path><path d="m14 2 2 2"></path><path d="m20 2-2 2"></path><path d="m18 5 3 3"></path></svg>
                            </div> */}
                            <div className="flex flex-col">
                                {/* <span className="text-xl font-black tracking-tighter text-white leading-none">GATHERLY</span> */}
                                {/* <span className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">Connect Locally</span>  */}
                            </div>
                        </Link>
                        <h1 className="text-6xl font-extrabold text-white tracking-tighter uppercase italic leading-none">Sign Up</h1>
                        <p className="text-white/20 text-[10px] font-bold uppercase tracking-[0.5em] leading-relaxed">Initialize your sovereign identity</p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-[10px] font-bold text-center uppercase tracking-widest animate-shake">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] ml-1">Full Name</label>
                            <input
                                type="text"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white font-bold focus:outline-none focus:ring-2 transition-all placeholder:text-white/10 text-sm ${touched.name && fieldErrors.name ? 'border-red-500/50 focus:ring-red-500/10' : 'border-white/5 focus:ring-primary/10 focus:border-primary/40'}`}
                                value={name}
                                onChange={(e) => handleChange('name', e.target.value, setName)}
                                onBlur={() => handleBlur('name', name)}
                                placeholder="YOUR FULL NAME"
                            />
                            {touched.name && fieldErrors.name && (
                                <p className="text-red-500 text-[10px] font-bold ml-1 mt-1 uppercase tracking-widest">{fieldErrors.name}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] ml-1">Identity</label>
                            <input
                                type="email"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white font-bold focus:outline-none focus:ring-2 transition-all placeholder:text-white/10 text-sm ${touched.email && fieldErrors.email ? 'border-red-500/50 focus:ring-red-500/10' : 'border-white/5 focus:ring-primary/10 focus:border-primary/40'}`}
                                value={email}
                                onChange={(e) => handleChange('email', e.target.value, setEmail)}
                                onBlur={() => handleBlur('email', email)}
                                placeholder="EMAIL@GATHERLY.COM"
                            />
                            {touched.email && fieldErrors.email && (
                                <p className="text-red-500 text-[10px] font-bold ml-1 mt-1 uppercase tracking-widest">{fieldErrors.email}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] ml-1">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className={`w-full bg-white/5 border rounded-2xl p-4 pr-10 text-white font-bold focus:outline-none focus:ring-2 transition-all placeholder:text-white/10 text-sm ${touched.password && fieldErrors.password ? 'border-red-500/50 focus:ring-red-500/10' : 'border-white/5 focus:ring-primary/10 focus:border-primary/40'}`}
                                        value={password}
                                        onChange={(e) => handleChange('password', e.target.value, setPassword)}
                                        onBlur={() => handleBlur('password', password)}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/10 hover:text-white transition-colors focus:outline-none"
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {touched.password && fieldErrors.password && (
                                    <p className="text-red-500 text-[10px] font-bold ml-1 mt-1 uppercase tracking-widest">{fieldErrors.password}</p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] ml-1">Confirm</label>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className={`w-full bg-white/5 border rounded-2xl p-4 text-white font-bold focus:outline-none focus:ring-2 transition-all placeholder:text-white/10 text-sm ${touched.confirmPassword && fieldErrors.confirmPassword ? 'border-red-500/50 focus:ring-red-500/10' : 'border-white/5 focus:ring-primary/10 focus:border-primary/40'}`}
                                    value={confirmPassword}
                                    onChange={(e) => handleChange('confirmPassword', e.target.value, setConfirmPassword)}
                                    onBlur={() => handleBlur('confirmPassword', confirmPassword)}
                                    placeholder="••••••••"
                                />
                                {touched.confirmPassword && fieldErrors.confirmPassword && (
                                    <p className="text-red-500 text-[10px] font-bold ml-1 mt-1 uppercase tracking-widest">{fieldErrors.confirmPassword}</p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!isFormValid}
                            className="w-full py-4 bg-primary text-white rounded-2xl font-bold uppercase tracking-[0.3em] shadow-xl shadow-primary/20 hover:bg-primary-hover hover:scale-[1.02] transition-all duration-300 active:scale-95 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Register Membership
                        </button>
                    </form>

                    <div className="space-y-8 ">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-white/5"></span>
                            </div>
                            <div className="relative flex justify-center text-[8px] font-bold uppercase tracking-[0.5em]">
                                <span className="bg-slate-950 px-4 text-white/20">Protocol Registration</span>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <div className="w-full max-w-[320px] rounded-2xl overflow-hidden border border-white/5 hover:border-primary/30 transition-all duration-500 shadow-2xl shadow-primary/5">
                                <GoogleLogin
                                    onSuccess={credentialResponse => {
                                        handleGoogleLogin(credentialResponse.credential);
                                    }}
                                    onError={() => {
                                        setError('Google Login Failed');
                                    }}
                                    theme="filled_black"
                                    shape="rectangular"
                                    text="continue_with"
                                    width="320"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 text-center pb-12">
                        <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">
                            Already within the network? <Link to="/login" className="text-primary hover:text-white transition-colors ml-2 underline underline-offset-4">Authenticate Access</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
