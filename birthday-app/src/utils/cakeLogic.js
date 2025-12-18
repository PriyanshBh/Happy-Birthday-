// Basic helpers for cake positioning
export const getCandlePositions = (count, cakeWidth) => {
    // Generate positions for candles on top of the cake
    // Simple distribution for now
    const positions = [];
    const rows = count > 10 ? 2 : 1;

    for (let i = 0; i < count; i++) {
        positions.push({
            id: i,
            // random skew for realism
            offset: Math.random() * 10 - 5
        });
    }
    return positions;
};
