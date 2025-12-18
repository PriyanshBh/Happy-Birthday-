import React, { useState } from 'react';
import styles from './InputScreen.module.css';

const InputScreen = ({ type, onComplete, onBack }) => {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name && age) {
            onComplete(name, age, type);
        }
    };

    return (
        <div className={styles.card}>
            <button className={styles.backBtn} onClick={onBack}>← Back</button>

            <h1 className={styles.title}>
                {type === 'mine' ? "Tell us about you!" : "Who is the lucky one?"}
            </h1>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                    <label>Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Name"
                        required
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Age</label>
                    <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="Age"
                        min="1"
                        max="120"
                        required
                    />
                </div>

                <button type="submit" className={styles.submitBtn}>
                    {type === 'mine' ? "Let's Celebrate!" : "Create Link"}
                </button>
            </form>
        </div>
    );
};

export default InputScreen;
