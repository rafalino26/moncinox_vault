'use client';

import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useTheme } from './ThemeProvider';

ChartJS.register(ArcElement, Tooltip, Legend);

interface DonutChartProps {
    pemasukan: number;
    pengeluaran: number;
}

export default function DashboardDonutChart({ pemasukan, pengeluaran }: DonutChartProps) {
    const { colorMode } = useTheme();
    const ink = colorMode === 'dark' ? '#c3afd6' : '#666';
    const data = {
        labels: ['Tabungan', 'Pengeluaran'],
        datasets: [
            {
                label: 'Jumlah (Rp)',
                data: [pemasukan, pengeluaran],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.7)',  // Hijau
                    'rgba(239, 68, 68, 0.7)',   // Merah
                ],
                borderColor: [
                    'rgba(34, 197, 94, 1)',
                    'rgba(239, 68, 68, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: { color: ink },
            },
            title: {
                display: true,
                text: 'Perbandingan Tabungan vs Pengeluaran Bulan Ini',
                color: ink,
            },
        },
    };

    return <Doughnut data={data} options={options} />;
}
