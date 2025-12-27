import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, ArrowRight } from 'lucide-react';
import NeonButton from '../ui/NeonButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// ============ SUPABASE CONFIGURATION ============
// Replace these with your actual Supabase credentials from Step 1.3
const supabaseUrl = 'https://vxyqgqxvwowvnjqtsrfp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ4eXFncXh2d293dm5qcXRzcmZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0MzYyODgsImV4cCI6MjA4MTAxMjI4OH0.MGq-dd1EF_1DCHQuygHZthgRAfEoJ3MfmlI_7A6-BmA';

// Initialize Supabase (this line uses the Supabase library we added in Step 4)
const supabase = (window as any).supabase.createClient(supabaseUrl, supabaseKey);

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  
  // ============ NEW: State to store form inputs ============
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // ============ NEW: Register Function ============
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if all fields are filled
    if (!username || !email || !password) {
      alert('Please fill in all fields');
      return;
    }

    // Check password length
    if (password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      // Check if username already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .single();

      if (existingUser) {
        alert('Username already taken! Please choose another.');
        setLoading(false);
        return;
      }

      // Create auth user in Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (authError) {
        alert('Registration error: ' + authError.message);
        setLoading(false);
        return;
      }

      // Add user to users table
      const { error: dbError } = await supabase
        .from('users')
        .insert([
          { 
            id: authData.user.id,
            username: username, 
            email: email 
          }
        ]);

      if (dbError) {
        alert('Error saving user data: ' + dbError.message);
        setLoading(false);
        return;
      }

      alert('✅ Registration successful! Please check your email to verify your account.');
      
      // Clear form
      setUsername('');
      setEmail('');
      setPassword('');
      
      // Switch to login mode
      setIsLogin(true);

    } catch (error: any) {
      alert('Unexpected error: ' + error.message);
    }

    setLoading(false);
  };

  // ============ NEW: Login Function ============
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if fields are filled
    if (!email || !password) {
      alert('Please enter your email and password');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) {
        alert('Login failed: ' + error.message);
        setLoading(false);
        return;
      }

      alert('✅ Login successful! Welcome back!');
      
      // Clear form
      setEmail('');
      setPassword('');
      
      // Close modal
      onClose();
      
      // TODO: Redirect to dashboard or main app page
      // You can add: window.location.href = '/dashboard';

    } catch (error: any) {
      alert('Unexpected error: ' + error.message);
    }

    setLoading(false);
  };

  // ============ NEW: Clear form when switching between login/register ============
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setUsername('');
    setEmail('');
    setPassword('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60]"
          />
          
          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-40%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, x: "-50%", y: "-40%" }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="fixed left-1/2 top-1/2 w-full max-w-2xl bg-slate-950 border border-white/10 rounded-3xl p-12 shadow-[0_0_50px_rgba(168,85,247,0.15)] z-[70] overflow-hidden"
          >
            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500" />
            <div className="absolute -top-32 -right-32 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px]" />
            <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]" />

            {/* Header */}
            <div className="flex justify-between items-start mb-10 relative z-10">
                <div>
                    <h2 className="text-4xl font-black font-orbitron text-white mb-2 tracking-tight">
                        {isLogin ? 'SYSTEM LOGIN' : 'NEW PROTOCOL'}
                    </h2>
                    <p className="text-slate-400 text-lg">
                        {isLogin ? 'Enter your credentials to access the mainframe.' : 'Initialize your career acceleration sequence.'}
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full"
                >
                    <X size={32} />
                </button>
            </div>

            {/* Form - MODIFIED: Added onSubmit handler */}
            <form 
              className="space-y-6 relative z-10" 
              onSubmit={isLogin ? handleLogin : handleRegister}
            >
                <AnimatePresence mode="popLayout">
                    {!isLogin && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-2 overflow-hidden"
                        >
                            <label className="text-sm font-bold text-slate-300 uppercase tracking-widest pl-1">Identity (Username)</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors w-6 h-6" />
                                {/* MODIFIED: Added value and onChange */}
                                <input
                                    type="text"
                                    placeholder="Enter username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-5 pl-14 pr-4 text-white text-lg focus:outline-none focus:border-cyan-400 transition-all placeholder:text-slate-600 focus:bg-slate-900/80"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-300 uppercase tracking-widest pl-1">Access Node (Email)</label>
                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors w-6 h-6" />
                        {/* MODIFIED: Added value and onChange */}
                        <input
                            type="email"
                            placeholder="user@nexus.dev"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-5 pl-14 pr-4 text-white text-lg focus:outline-none focus:border-cyan-400 transition-all placeholder:text-slate-600 focus:bg-slate-900/80"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-300 uppercase tracking-widest pl-1">Security Key</label>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors w-6 h-6" />
                        {/* MODIFIED: Added value and onChange */}
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-5 pl-14 pr-4 text-white text-lg focus:outline-none focus:border-cyan-400 transition-all placeholder:text-slate-600 focus:bg-slate-900/80"
                        />
                    </div>
                </div>

                <div className="pt-6">
                    {/* MODIFIED: Changed to type="submit" and added disabled state */}
                    <NeonButton 
                      fullWidth 
                      type="submit"
                      disabled={loading}
                      className="py-6 text-lg"
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Initialize Session' : 'Register Node')} 
                        <ArrowRight className="w-6 h-6 ml-2" />
                    </NeonButton>
                </div>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center relative z-10">
                <p className="text-slate-400 text-base">
                    {isLogin ? "No access clearance? " : "Already registered? "}
                    {/* MODIFIED: Changed onClick to use toggleMode */}
                    <button
                        onClick={toggleMode}
                        type="button"
                        className="text-cyan-400 hover:text-cyan-300 font-bold ml-1 transition-colors hover:underline decoration-2 underline-offset-4"
                    >
                        {isLogin ? 'Request Access' : 'Login'}
                    </button>
                </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;