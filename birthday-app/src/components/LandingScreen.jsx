import React from 'react';
import styles from './LandingScreen.module.css';

const LandingScreen = ({ onChoice }) => {
    return (
        <div className={styles.card}>
            <h1 className={styles.title}>Welcome!</h1>
            <p className={styles.subtitle}>Who are we celebrating today?</p>

            <div className={styles.buttons}>
                <button
                    className={styles.primaryBtn}
                    onClick={() => onChoice('mine')}
                >
                    It's My Birthday!
                </button>
                <button
                    className={styles.secondaryBtn}
                    onClick={() => onChoice('send')}
                >
                    Send to Someone
                </button>
            </div>
        </div>
    );
};

export default LandingScreen;
