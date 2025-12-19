import React from 'react';
import styles from './Candle.module.css';

const Candle = ({ active, index, onClick, startDelaySeconds = 0 }) => {
    return (
        <div
            className={styles.container}
            style={{ animationDelay: `${startDelaySeconds + index * 0.1}s` }}
            onClick={onClick}
        >
            <div className={styles.candle}>
                {active && (
                    <div className={styles.flameContainer}>
                        <div className={styles.flame}></div>
                        <div className={styles.innerFlame}></div>
                        <div className={styles.glow}></div>
                    </div>
                )}
                <div className={styles.wick}></div>
                <div className={styles.body}>
                    <div className={styles.stripe1}></div>
                    <div className={styles.stripe2}></div>
                </div>
            </div>
        </div>
    );
};

export default Candle;
