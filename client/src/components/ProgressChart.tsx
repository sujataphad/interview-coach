'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { SavedSession } from '@/types/interview';

interface ProgressChartProps {
  sessions: SavedSession[];
}

export default function ProgressChart({ sessions }: ProgressChartProps) {
  // Reverse so oldest session is on the left, newest on the right
  const chartData = [...sessions].reverse().map((s, idx) => ({
    session: `#${idx + 1}`,
    date: new Date(s.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    }),
    overall: s.report?.overallScore ?? 0,
    clarity: s.report?.clarityScore ?? 0,
    structure: s.report?.structureScore ?? 0,
    comfortLevel: s.comfortLevel,
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Score Progress Over Time</h2>
          <p className="text-xs text-slate-500">
            Track your overall, clarity, and structure scores across practice sessions
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {sessions.length} {sessions.length === 1 ? 'Session' : 'Sessions'}
        </span>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#64748b' }}
              stroke="#cbd5e1"
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 2, 4, 6, 8, 10]}
              tick={{ fontSize: 12, fill: '#64748b' }}
              stroke="#cbd5e1"
            />
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '12px',
              }}
              formatter={(value: number, name: string) => [`${value}/10`, name]}
              labelFormatter={(label, payload) => {
                const level = payload?.[0]?.payload?.comfortLevel;
                return `${label}${level ? ` · Cam Level ${level}` : ''}`;
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Line
              type="monotone"
              dataKey="overall"
              name="Overall"
              stroke="#6366f1"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="clarity"
              name="Clarity"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="structure"
              name="Structure"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}