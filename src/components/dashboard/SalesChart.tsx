import React, { useMemo, useState } from 'react';
import { Sale } from '../../types/sale';

interface SalesChartProps {
    sales: Sale[];
    period: 'week' | 'month' | 'year'; // Pour l'instant on gère surtout 'week'
}

const SalesChart: React.FC<SalesChartProps> = ({ sales, period }) => {
    // 1. Préparer les données pour les 7 derniers jours
    const chartData = useMemo(() => {
        const days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const dayName = date.toLocaleDateString('fr-FR', { weekday: 'short' });

            // Filter sales for this day
            const dayTotal = sales
                .filter(s => {
                    if (!s.createdAt) return false;
                    const sDate = new Date(s.createdAt);
                    // Comparaison simple des dates locales
                    return sDate.getDate() === date.getDate() &&
                        sDate.getMonth() === date.getMonth() &&
                        sDate.getFullYear() === date.getFullYear();
                })
                .reduce((sum, s) => sum + s.totalAmount, 0);

            days.push({ day: dayName, value: dayTotal, date: date });
        }
        return days;
    }, [sales]);

    const maxValue = Math.max(...chartData.map(d => d.value), 1000); // Min 1000 to avoid div by zero

    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '200px', gap: '8px', paddingBottom: '10px' }}>
                {chartData.map((data, index) => {
                    const heightPercent = Math.max((data.value / maxValue) * 100, 2); // Min 2% height
                    return (
                        <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
                            {/* Tooltip on hover could go here */}
                            <div
                                style={{
                                    opacity: 0.8,
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    marginBottom: '4px',
                                    color: 'var(--text-secondary)'
                                }}
                            >
                                {data.value > 0 ? (data.value / 1000).toFixed(0) + 'k' : ''}
                            </div>
                            <div
                                style={{
                                    width: '100%',
                                    maxWidth: '40px',
                                    height: `${heightPercent}%`,
                                    background: 'var(--gradient-primary)',
                                    borderRadius: '8px 8px 0 0',
                                    transition: 'height 0.5s ease',
                                    position: 'relative',
                                    minHeight: '4px'
                                }}
                                title={`${data.value.toLocaleString()} FCFA`}
                            >
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                                {data.day}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SalesChart;
