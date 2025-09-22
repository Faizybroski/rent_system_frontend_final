import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PropTypes from 'prop-types';

export default function DashboardLineChart({ title, data, dataKey, color }) {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <h3 style={{ marginLeft: '1rem' }}>{title}</h3>
      <ResponsiveContainer>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="count" stroke={color} strokeWidth={2} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

DashboardLineChart.propTypes = {
  title: PropTypes.string,
  data: PropTypes.array,
  dataKey: PropTypes.string,
  color: PropTypes.string
};
