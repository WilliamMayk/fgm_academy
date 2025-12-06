import './App.css'
import Pages from "@/pages/index.jsx"
import { Toaster } from "@/components/ui/toaster"
import LoginModal from "@/components/auth/LoginModal"
import { useState, useEffect } from 'react'

function App() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginMode, setLoginMode] = useState('login');

  useEffect(() => {
    // Listen for showLoginModal event
    const handleShowLogin = (event) => {
      setLoginMode(event.detail?.mode || 'login');
      setShowLoginModal(true);
    };

    window.addEventListener('showLoginModal', handleShowLogin);

    // Check URL for login parameter
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('login') === 'true' || urlParams.get('signup') === 'true') {
      setLoginMode(urlParams.get('signup') === 'true' ? 'signup' : 'login');
      setShowLoginModal(true);
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    }

    return () => {
      window.removeEventListener('showLoginModal', handleShowLogin);
    };
  }, []);

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    // Reload page to update user state
    window.location.reload();
  };

  return (
    <>
      <Pages />
      <Toaster />
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)}
        mode={loginMode}
        onSuccess={handleLoginSuccess}
      />
    </>
  )
}

export default App 