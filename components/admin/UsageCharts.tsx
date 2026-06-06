"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";

interface UsageRecord {
    id: string;
    userId: string;
    userName: string | null;
    department: string | null;
    organization: string | null;
    modelName: string;
    inputTokens: number | null;
    outputTokens: number | null;
    estimatedCost: string | null;
    createdAt: string;
}

interface Props {
    usage: UsageRecord[];
}

export default function UsageCharts({ usage }: Props) {
    // Process data for Bar Chart (Cost per Day)
    const costPerDay = usage.reduce((acc: Record<string, number>, curr) => {
        const date = new Date(curr.createdAt).toLocaleDateString();
        acc[date] = (acc[date] || 0) + parseFloat(curr.estimatedCost || "0");
        return acc;
    }, {});

    const barChartData = Object.keys(costPerDay).map((date) => ({
        date,
        cost: costPerDay[date],
    }));

    // Process data for Donut Chart (Usage by Model)
    const usageByModel = usage.reduce((acc: Record<string, number>, curr) => {
        acc[curr.modelName] = (acc[curr.modelName] || 0) + 1;
        return acc;
    }, {});

    const donutChartData = Object.keys(usageByModel).map((model) => ({
        name: model,
        value: usageByModel[model],
    }));

    const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Bar Chart */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-800">
                <h3 className="text-lg font-semibold mb-4 text-black dark:text-white">Daily Cost</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barChartData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-zinc-700" />
                            <XAxis dataKey="date" className="text-xs" tick={{ fill: '#888888' }} />
                            <YAxis className="text-xs" tick={{ fill: '#888888' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ color: '#000' }}
                            />
                            <Legend />
                            <Bar dataKey="cost" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Cost ($)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Donut Chart */}
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-800">
                <h3 className="text-lg font-semibold mb-4 text-black dark:text-white">Usage by Model</h3>
                <div className="h-[300px] w-full flex justify-center items-center">
                    {donutChartData.length === 0 ? (
                        <p className="text-gray-500">No data available</p>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={donutChartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                                >
                                    {donutChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ color: '#000' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
}
