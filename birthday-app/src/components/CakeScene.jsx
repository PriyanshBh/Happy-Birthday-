import React, { useEffect, useState } from 'react';
import Candle from './Candle';
import styles from './CakeScene.module.css';

const CANDLE_BASE_TOP = 42; // Keeps candles centered on the cake top
const NAME_BAND = { upper: 4, lower: -8 }; // Y percentages relative to candle origin to protect the name area
const CENTER_GAP = { x: 10, y: 6 }; // Buffer around the middle of the cake
const CANDLE_ANIMATION_START_DELAY_S = 2;

const CakeScene = ({ name, age, isBlowing, candlesExtinguished, onStartListening, micPermission, volume, onCandleClick }) => {
    const [candles, setCandles] = useState([]);
    const [candlesReady, setCandlesReady] = useState(false);

    useEffect(() => {
        const newCandles = [];
        const count = Math.min(age, 50);
        const maxAttempts = count * 6;
        let attempts = 0;

        // Distribute candles in a perfect elliptical ring
        const ringRadiusX = 18; // Width radius (percentage)
        const ringRadiusY = 10; // Height radius (percentage)

        for (let i = 0; i < count; i++) {
            // Distribute evenly around the circle
            const angle = (i / count) * Math.PI * 2;

            // Calculate position on the ellipse
            const x = Math.cos(angle) * ringRadiusX;
            const y = Math.sin(angle) * ringRadiusY;

            newCandles.push({
                id: i,
                x: x,
                y: y,
                scale: 0.9 + Math.random() * 0.1, // Slight size variation for realism
                zIndex: 20 + Math.floor(y) // Depth sorting based on Y position
            });
        }

        setCandles(newCandles);
        setCandlesReady(false);

        // Wait for all candles to animate in (start delay + 0.6s animation + last candle delay)
        const lastCandleDelay = (newCandles.length - 1) * 0.1 * 1000; // 0.1s per candle
        const animationDuration = 600; // 0.6s
        const startDelay = CANDLE_ANIMATION_START_DELAY_S * 1000;
        const totalDelay = startDelay + lastCandleDelay + animationDuration + 500; // Extra 500ms buffer

        const timer = setTimeout(() => {
            setCandlesReady(true);
        }, totalDelay);

        return () => clearTimeout(timer);
    }, [age]);

    return (
        <div className={styles.scene}>
            {/* Top Section - Messages and Controls */}
            <div className={styles.topSection}>
                {!candlesExtinguished ? (
                    <div className={styles.interactionArea}>
                        {!candlesReady ? (
                            <p className={styles.instruction}>✨ Lighting the candles...</p>
                        ) : micPermission === 'granted' ? (
                            <>
                                <p className={styles.instruction}>🎂 Blow into your microphone!</p>
                                <div className={styles.volumeMeterBg}>
                                    <div
                                        className={styles.volumeBar}
                                        style={{ width: `${Math.min(volume * 300, 100)}%` }}
                                    />
                                </div>
                            </>
                        ) : (
                            <>
                                <p className={styles.instruction}>Ready to make a wish?</p>
                                <button
                                    onClick={onStartListening}
                                    className={styles.blowButton}
                                >
                                    🎂 Click & Blow the Candles!
                                </button>
                            </>
                        )}

                        {micPermission === 'denied' && candlesReady && (
                            <p className={styles.hint}>Click on candles to blow them out!</p>
                        )}
                    </div>
                ) : (
                    <div className={styles.celebrationMessage}>
                        <h1>🎉 Happy Birthday! 🎉</h1>
                    </div>
                )}
            </div>

            {/* Bottom Section - Cake */}
            <div className={styles.cakeContainer}>
                <div className={styles.cakeWrapper}>
                    {/* Cake Image */}
                    <img src="/assets/cake.png" alt="Birthday Cake" className={styles.cakeImage} />

                    {/* Name Text - Positioned on the flat top */}
                    <div className={styles.nameOverlay}>
                        <div className={styles.personName}>{name}</div>
                    </div>

                    {/* Candles Layer - Positioned on the top surface */}
                    <div className={styles.candlesLayer}>
                        {candles.map((candle) => (
                            <div
                                key={candle.id}
                                className={styles.candleWrapper}
                                style={{
                                    left: `${50 + candle.x}%`,
                                    top: `${CANDLE_BASE_TOP + candle.y}%`,
                                    zIndex: candle.zIndex,
                                    transform: `scale(${candle.scale})`
                                }}
                            >
                                <Candle
                                    index={candle.id}
                                    active={!candlesExtinguished}
                                    startDelaySeconds={CANDLE_ANIMATION_START_DELAY_S}
                                    onClick={() => onCandleClick && onCandleClick(candle.id)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CakeScene;
