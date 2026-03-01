import React from 'react';
import { Users, UserX, UserCheck, ShieldAlert, FileText, ChevronRight } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import GlassCard from '../components/ui/GlassCard';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement, BarElement,
    Title, Tooltip, Legend, ArcElement
);

// Mock Data
const statCards = [
    { title: "Total Verifications", value: "2,451", icon: Users, color: "text-primary", bg: "bg-primary/20" },
    { title: "Approved", value: "1,832", icon: UserCheck, color: "text-success", bg: "bg-success/20" },
    { title: "Flagged Suspicious", value: "419", icon: ShieldAlert, color: "text-warning", bg: "bg-warning/20" },
    { title: "Rejected", value: "200", icon: UserX, color: "text-danger", bg: "bg-danger/20" },
];

const mockTableData = [
    { id: "usr_8921a", time: "10 mins ago", score: 12, status: "Approved", name: "Amit Kumar" },
    { id: "usr_7382b", time: "1 hour ago", score: 84, status: "Rejected", name: "Pooja Sharma" },
    { id: "usr_9912c", time: "3 hours ago", score: 45, status: "Flagged", name: "Rahul Verma" },
    { id: "usr_4451d", time: "5 hours ago", score: 22, status: "Approved", name: "Sneha Patel" },
];

const AdminDashboard = () => {

    const lineChartData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Verifications',
                data: [150, 230, 180, 290, 310, 120, 140],
                borderColor: '#00C2FF',
                backgroundColor: 'rgba(0,194,255,0.1)',
                tension: 0.4,
                fill: true,
            }
        ],
    };

    const doughnutData = {
        labels: ['Low Risk', 'Medium Risk', 'High Risk'],
        datasets: [
            {
                data: [75, 17, 8],
                backgroundColor: ['rgba(0,200,83,0.8)', 'rgba(255,152,0,0.8)', 'rgba(255,59,59,0.8)'],
                borderColor: '#0A192F',
                borderWidth: 2,
            },
        ],
    };

    const barChartData = {
        labels: ['Spoofing', 'Forged ID', 'Face Mismatch', 'Invalid Details'],
        datasets: [
            {
                label: 'Fraud Types',
                data: [45, 25, 60, 15],
                backgroundColor: 'rgba(255,59,59,0.7)',
                borderRadius: 4,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: '#E6F1FF' } }
        },
        scales: {
            x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0' } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0' } }
        }
    };

    return (
        <div className="p-6 md:p-10 max-w-[1600px] mx-auto min-h-screen">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Admin Console</h1>
                    <p className="text-gray-400 mt-1">Real-time platform metrics and risk monitoring</p>
                </div>
                <button className="btn-secondary text-sm py-2"><FileText size={16} className="inline mr-2" /> Export Audit Report</button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, idx) => {
                    const Icon = stat.icon;
                    return (
                        <GlassCard key={idx} className="flex items-center p-6 hover:shadow-lg transition-transform hover:-translate-y-1">
                            <div className={`p-4 rounded-xl mr-4 ${stat.bg} ${stat.color}`}>
                                <Icon size={24} />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                                <h3 className="text-3xl font-bold mt-1">{stat.value}</h3>
                            </div>
                        </GlassCard>
                    )
                })}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 h-[350px]">
                <GlassCard className="lg:col-span-2 flex flex-col h-full">
                    <h3 className="font-bold text-lg mb-4">Verification Activity</h3>
                    <div className="flex-grow relative">
                        <Line data={lineChartData} options={chartOptions} />
                    </div>
                </GlassCard>

                <GlassCard className="flex flex-col h-full">
                    <h3 className="font-bold text-lg mb-4">Risk Distribution</h3>
                    <div className="flex-grow relative flex items-center justify-center">
                        <div className="w-[80%] h-[80%]">
                            <Doughnut data={doughnutData} options={{ ...chartOptions, scales: { x: { display: false }, y: { display: false } } }} />
                        </div>
                    </div>
                </GlassCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <GlassCard className="flex flex-col h-[350px]">
                    <h3 className="font-bold text-lg mb-4">Fraud Attempts Breakdown</h3>
                    <div className="flex-grow relative">
                        <Bar data={barChartData} options={{ ...chartOptions, indexAxis: 'y' }} />
                    </div>
                </GlassCard>

                {/* Data Table */}
                <GlassCard className="col-span-1 lg:col-span-2 overflow-hidden flex flex-col p-0">
                    <div className="p-6 border-b border-white/5 flex justify-between items-center">
                        <h3 className="font-bold text-lg">Recent Verifications</h3>
                        <button className="text-accent text-sm hover:underline flex items-center">View All <ChevronRight size={16} /></button>
                    </div>

                    <div className="overflow-x-auto w-full">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 text-gray-400 text-sm border-b border-white/10 uppercase tracking-wider">
                                    <th className="p-4 font-medium">User ID</th>
                                    <th className="p-4 font-medium">Name</th>
                                    <th className="p-4 font-medium">Risk Score</th>
                                    <th className="p-4 font-medium">Status</th>
                                    <th className="p-4 font-medium text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {mockTableData.map((row, idx) => (
                                    <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-gray-400 font-mono">{row.id}</td>
                                        <td className="p-4">{row.name} <span className="text-xs text-gray-500 block">{row.time}</span></td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-2 bg-gray-800 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full ${row.score < 40 ? 'bg-success' : row.score < 70 ? 'bg-warning' : 'bg-danger'}`}
                                                        style={{ width: `${row.score}%` }}
                                                    ></div>
                                                </div>
                                                <span className="font-medium">{row.score}%</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-medium border ${row.status === 'Approved' ? 'bg-success/10 text-success border-success/20' :
                                                    row.status === 'Rejected' ? 'bg-danger/10 text-danger border-danger/20' :
                                                        'bg-warning/10 text-warning border-warning/20'
                                                }`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button className="text-accent hover:text-white transition-colors">Review</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            </div>

        </div>
    );
};

export default AdminDashboard;
