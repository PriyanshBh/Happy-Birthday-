import { useState, useEffect, useRef } from 'react';
import LandingScreen from './components/LandingScreen';
import InputScreen from './components/InputScreen';
import CakeScene from './components/CakeScene';
import Confetti from './components/Confetti';
import { useBlowDetection } from './hooks/useBlowDetection';
import { getUrlParams, generateShareUrl } from './utils/urlHelpers';
import './App.css';

function App() {
  const [screen, setScreen] = useState('landing');
  const [userData, setUserData] = useState({ name: '', age: '' });
  const [candlesExtinguished, setCandlesExtinguished] = useState(false);

  const audioRef = useRef(null);

  const { requestPermission, startListening, stopListening, isListening, isBlowing, volume, micPermission } = useBlowDetection();

  // Check URL params on load
  useEffect(() => {
    const { name, age } = getUrlParams();
    if (name && age) {
      setUserData({ name, age });
      setScreen('cake');
    }
  }, []);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio('/assets/song.mp3');
    audioRef.current.loop = true;
  }, []);

  // Handle Blowing
  useEffect(() => {
    if (isBlowing && !candlesExtinguished) {
      setCandlesExtinguished(true);
      stopListening();
      playCelebration();
    }
  }, [isBlowing, candlesExtinguished, stopListening]);

  const playCelebration = () => {
    if (audioRef.current) {
      audioRef.current.volume = 0.6;
      audioRef.current.play().catch(e => console.log("Audio play failed", e));
    }
  };

  const handleStartFlow = (type) => {
    if (type === 'mine') {
      setScreen('input-mine');
    } else {
      setScreen('input-send');
    }
  };

  const handleInputComplete = async (name, age, type) => {
    if (type === 'mine') {
      // Request mic permission during input submission
      await requestPermission();

      setUserData({ name, age });
      setScreen('cake');
    } else {
      const url = generateShareUrl(name, age);
      if (navigator.share) {
        navigator.share({
          title: 'Birthday Cake',
          text: `Happy Birthday ${name}!`,
          url: url
        }).catch(console.error);
      } else {
        navigator.clipboard.writeText(url).then(() => {
          alert(`Link copied to clipboard!\n${url}`);
        }).catch(() => {
          prompt("Copy this link:", url);
        });
      }
    }
  };

  const handleReadyToBlow = () => {
    startListening();
  };

  // Auto-start listening if permission granted
  useEffect(() => {
    if (screen === 'cake' && micPermission === 'granted' && !candlesExtinguished && !isListening) {
      startListening();
    }
  }, [screen, micPermission, candlesExtinguished, isListening, startListening]);

  // Fallback: Click candles to extinguish
  const handleCandleClick = () => {
    if (micPermission === 'denied' && !candlesExtinguished) {
      setCandlesExtinguished(true);
      playCelebration();
    }
  };

  return (
    <div className="app-container">
      <Confetti active={candlesExtinguished} />

      {screen === 'landing' && (
        <LandingScreen onChoice={handleStartFlow} />
      )}

      {(screen === 'input-mine' || screen === 'input-send') && (
        <InputScreen
          type={screen === 'input-mine' ? 'mine' : 'send'}
          onComplete={handleInputComplete}
          onBack={() => setScreen('landing')}
        />
      )}

      {screen === 'cake' && (
        <CakeScene
          name={userData.name}
          age={parseInt(userData.age)}
          isBlowing={isListening}
          candlesExtinguished={candlesExtinguished}
          onStartListening={handleReadyToBlow}
          onCandleClick={handleCandleClick}
          micPermission={micPermission}
          volume={volume}
        />
      )}

      <footer className="developer-footer" aria-label="Developer links">
  <div className="developer-footer-inner">
    <a
      className="developer-link"
      href="https://github.com/PriyanshBh"
      target="_blank"
      rel="noreferrer"
    >
      GitHub
    </a>

    <span className="developer-credit">Made with ❤️ by Priyansh</span>

    <a
      className="developer-link"
      href="https://www.linkedin.com/in/priyansh-bhardwaj-hmr/"
      target="_blank"
      rel="noreferrer"
    >
      LinkedIn
    </a>
  </div>
</footer>

    </div>
  );
}

export default App;
