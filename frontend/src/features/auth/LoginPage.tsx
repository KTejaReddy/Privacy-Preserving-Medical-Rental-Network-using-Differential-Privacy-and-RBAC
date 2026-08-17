import React, { useState } from 'react';
import { useIdentity } from '../../providers/IdentityProvider';
import { ROLES } from '../../shared/constants';
import { ShieldCheck, User, KeyRound, LogIn } from 'lucide-react';
import { Button } from '../../components/ui/button';

export const LoginPage: React.FC = () => {
  const { login } = useIdentity();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsAuthenticating(true);

    setTimeout(() => {
      setIsAuthenticating(false);
      // Sample hardcoded credentials for demo purposes
      if (username === 'admin' && password === 'admin') {
        login(username, ROLES.ADMIN);
      } else if (username === 'staff' && password === 'staff') {
        login(username, ROLES.HOSPITAL);
      } else if (username === 'patient' && password === 'patient') {
        login(username, ROLES.PATIENT);
      } else if (username === 'vendor' && password === 'vendor') {
        login(username, ROLES.VENDOR);
      } else {
        setError('Invalid credentials. Please use the sample accounts provided.');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
      <div className="w-full max-w-md">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground mb-4 shadow-lg shadow-primary/20">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">MediShare Secure</h1>
          <p className="text-muted-foreground mt-2 font-medium">Enterprise Privacy-Preserving Network</p>
        </div>

        {/* Login Card */}
        <div className="bg-card border border-border p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-500 relative overflow-hidden">
          {/* Decorative Top Accent */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-emerald-400 to-blue-500"></div>
          
          <h2 className="text-xl font-bold text-foreground mb-6">Sign In</h2>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground ml-1">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-muted-foreground/50" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="w-5 h-5 text-muted-foreground/50" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm text-center border border-red-200 dark:border-red-900/50 animate-in slide-in-from-top-2">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              loading={isAuthenticating}
              className="w-full py-6 rounded-xl text-md font-bold shadow-md hover:shadow-lg transition-all gap-2 mt-2"
            >
              {!isAuthenticating && <LogIn className="w-5 h-5" />}
              {isAuthenticating ? 'Authenticating...' : 'Access Platform'}
            </Button>
          </form>
        </div>

        {/* Sample Credentials Card */}
        <div className="mt-8 bg-muted/30 border border-dashed border-border rounded-xl p-5 text-sm text-muted-foreground shadow-sm">
          <h3 className="font-bold text-foreground mb-3 uppercase tracking-wider text-xs">Demo Accounts Available</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="flex justify-between border-b pb-1">
              <span className="font-medium">Security Officer</span>
              <span className="font-mono text-xs bg-background px-1.5 py-0.5 rounded border">admin / admin</span>
            </div>
            <div className="flex justify-between border-b pb-1">
              <span className="font-medium">Medical Staff</span>
              <span className="font-mono text-xs bg-background px-1.5 py-0.5 rounded border">staff / staff</span>
            </div>
            <div className="flex justify-between border-b pb-1">
              <span className="font-medium">Patient</span>
              <span className="font-mono text-xs bg-background px-1.5 py-0.5 rounded border">patient / patient</span>
            </div>
            <div className="flex justify-between border-b pb-1">
              <span className="font-medium">Vendor</span>
              <span className="font-mono text-xs bg-background px-1.5 py-0.5 rounded border">vendor / vendor</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
