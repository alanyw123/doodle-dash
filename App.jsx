import { useEffect } from 'react';
import DoodleDash from './Game';

// Capacitor plugins (will be available after cap sync)
let StatusBar, SplashScreen;
try {
  ({ StatusBar } = require('@capacitor/status-bar'));
  ({ SplashScreen } = require('@capacitor/splash-screen'));
} catch (e) {
  // Running in browser, plugins not available
}

export default function App() {
  useEffect(() => {
    // Initialize Capacitor plugins when running as native app
    const initApp = async () => {
      try {
        if (StatusBar) {
          await StatusBar.setStyle({ style: 'LIGHT' });
          await StatusBar.setBackgroundColor({ color: '#fdf6e3' });
        }
        if (SplashScreen) {
          await SplashScreen.hide();
        }
      } catch (e) {
        // Not running in Capacitor, ignore
      }
    };
    initApp();

    // Prevent pull-to-refresh and bounce on iOS
    document.body.addEventListener('touchmove', (e) => {
      if (e.target.tagName === 'CANVAS') {
        e.preventDefault();
      }
    }, { passive: false });

    // Lock orientation to landscape if possible
    try {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (e) {}

  }, []);

  return <DoodleDash />;
}
