import React from 'react';
import './SplashScreen.css';
import Splash from '../../image/splash.jpg'

const SplashScreen = ({ imageUrl, slogan, isSliding }) => {
  const splashClasses = `splash-screen ${isSliding ? 'slide-up-end' : ''}`;

  return (
    <div className={splashClasses}>
      <img src={Splash} alt={slogan} className="splash-logo" />
    </div>
  );
};

export default SplashScreen;