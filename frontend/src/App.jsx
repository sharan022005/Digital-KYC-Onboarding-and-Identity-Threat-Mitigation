import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-background text-text-main font-sans selection:bg-accent/30 flex flex-col relative overflow-hidden">

      {/* Global Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[50%] bg-accent/10 rounded-full blur-[100px]"></div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-50 w-full border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold hover:text-accent transition-colors">
            <ShieldAlert className="text-accent" />
            <span>Suraksha<span className="text-accent">KYC</span></span>
          </Link>
          <div className="flex gap-6 text-sm font-medium text-gray-300">
            <Link to="/kyc-flow" className="hover:text-white transition-colors">Verification</Link>
            <Link to="/admin" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow relative z-10 w-full">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-6text-center text-sm text-gray-500 border-t border-white/5 mt-auto">
        <p>© 2026 SurakshaKYC - Secure Identity Verification Platform</p>
      </footer>
    </div>
  );
}

export default App;
