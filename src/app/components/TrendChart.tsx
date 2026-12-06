'use client';

import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';
import type { Transaction } from '@prisma/client';
import { useMemo } from 'react';
import { groupTransactionsByDay } from '../lib/transaction-groups';
import { useTheme } from './ThemeProvider';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function TrendChart({ data }: { data: Transaction[] }) {
    const { colorMode, preference } = useTheme();
    const nailong = preference.theme.startsWith('nailong');
    const ink = nailong ? colorMode === 'dark' ? '#dcc7a0' : '#887247' : colorMode === 'dark' ? '#c3afd6' : '#666';
    const grid = nailong ? '#a88a4c33' : colorMode === 'dark' ? '#60497366' : '#0000001a';
    // Proses data: kelompokkan pengeluaran per hari
    const days = useMemo(() => groupTransactionsByDay(data), [data]);

    const chartData = {
        labels: days.map(day => day.tanggal),
        datasets: [
            {
                label: 'Pengeluaran Harian',
                data: days.map(day => day.total),
                backgroundColor: nailong ? '#c39a48cc' : 'rgba(139, 92, 246, 0.7)',
                borderColor: nailong ? '#b58937' : 'rgba(139, 92, 246, 1)',
                borderWidth: 1,
            },
        ],
    };
    
    const options = {
        responsive: true,
        scales: { x: { ticks: { color: ink }, grid: { color: grid } }, y: { ticks: { color: ink }, grid: { color: grid } } },
        plugins: {
            legend: {
                display: false, // Kita tidak butuh legend untuk satu data
            },
            title: {
                display: true,
                text: 'iniii 7 hari terakhirrr',
                color: ink,
            },
        },
    };

    return <Bar data={chartData} options={options} />;
}
