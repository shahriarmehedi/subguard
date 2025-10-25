import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ChartOptions
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export const FatigueCurveChart: React.FC = () => {
    const data = {
        labels: ['2020', '2021', '2022', '2023', '2024', '2025'],
        datasets: [
            {
                label: 'Average Subscriptions per Person',
                data: [6, 8, 10, 12, 14, 17],
                fill: true,
                backgroundColor: (context: { chart: { ctx: CanvasRenderingContext2D } }) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
                    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.05)');
                    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    return gradient;
                },
                borderColor: 'rgb(0, 0, 0)',
                borderWidth: 3,
                pointBackgroundColor: 'rgb(0, 0, 0)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                tension: 0.4,
            },
        ],
    };

    const options: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: 'rgba(99, 102, 241, 0.5)',
                borderWidth: 1,
                displayColors: false,
                callbacks: {
                    label: function (context) {
                        return `${context.parsed.y} subscriptions`;
                    }
                }
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#71717a',
                    font: {
                        size: 12,
                        weight: 500,
                    },
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                ticks: {
                    color: '#71717a',
                    font: {
                        size: 12,
                        weight: 500,
                    },
                    stepSize: 2,
                    callback: function (value) {
                        return value;
                    }
                },
            },
        },
    };

    return (
        <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-neutral-900 tracking-tight">
                        The Subscription Fatigue Curve
                    </h3>
                    <p className="text-sm text-neutral-600 mt-1">
                        Average number of subscriptions per person, 2020-2025
                    </p>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-300">
                    <div className="w-2 h-2 rounded-full bg-neutral-900"></div>
                    <span className="text-xs font-medium text-neutral-900">Growing 42% annually</span>
                </div>
            </div>

            <div className="h-72">
                <Line data={data} options={options} />
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="text-center p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div className="text-2xl font-bold text-neutral-900 tabular-nums">6</div>
                    <div className="text-xs text-neutral-600 mt-1">2020</div>
                </div>
                <div className="text-center p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div className="text-2xl font-bold text-neutral-900 tabular-nums">10</div>
                    <div className="text-xs text-neutral-600 mt-1">2022</div>
                </div>
                <div className="text-center p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div className="text-2xl font-bold text-neutral-900 tabular-nums">14</div>
                    <div className="text-xs text-neutral-600 mt-1">2024</div>
                </div>
                <div className="text-center p-3 bg-neutral-100 rounded-lg border border-neutral-300">
                    <div className="text-2xl font-bold text-neutral-900 tabular-nums">17</div>
                    <div className="text-xs text-neutral-600 mt-1 font-medium">2025 (projected)</div>
                </div>
            </div>
        </div>
    );
};
