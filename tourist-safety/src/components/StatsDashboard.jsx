import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import styled from 'styled-components';

const StatsContainer = styled.div`
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 1.5rem;
  box-shadow: ${({ theme }) => theme.shadows.md};
  margin-bottom: 2rem;
`;

const StatsTitle = styled.h3`
  font-size: 1.25rem;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 1.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: ${({ theme }) => theme.colors.light};
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  padding: 1.5rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme, color }) => color || theme.colors.primary};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.gray};
`;

const ChartContainer = styled.div`
  height: 300px;
  margin-top: 1rem;
`;

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'white',
        padding: '0.5rem',
        border: '1px solid #e2e8f0',
        borderRadius: '0.25rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
        <p style={{ margin: '0.25rem 0 0 0', color: payload[0].color }}>
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const StatsDashboard = () => {
  // Sample data - in a real app, this would come from an API
  const stats = [
    { name: 'Today', safe: 42, unsafe: 8 },
    { name: 'Mon', safe: 38, unsafe: 12 },
    { name: 'Tue', safe: 45, unsafe: 5 },
    { name: 'Wed', safe: 40, unsafe: 10 },
    { name: 'Thu', safe: 43, unsafe: 7 },
    { name: 'Fri', safe: 47, unsafe: 3 },
    { name: 'Sat', safe: 50, unsafe: 0 },
  ];

  const totalSafe = stats.reduce((sum, day) => sum + day.safe, 0);
  const totalUnsafe = stats.reduce((sum, day) => sum + day.unsafe, 0);
  const safetyPercentage = Math.round((totalSafe / (totalSafe + totalUnsafe)) * 100);

  return (
    <StatsContainer>
      <StatsTitle>Safety Statistics</StatsTitle>
      
      <StatsGrid>
        <StatCard>
          <StatValue color="#16a34a">{safetyPercentage}%</StatValue>
          <StatLabel>Safety Rate</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue color="#2563eb">{totalSafe}</StatValue>
          <StatLabel>Safe Movements</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue color="#dc2626">{totalUnsafe}</StatValue>
          <StatLabel>Alerts Triggered</StatLabel>
        </StatCard>
        <StatCard>
          <StatValue color="#d97706">24/7</StatValue>
          <StatLabel>Monitoring</StatLabel>
        </StatCard>
      </StatsGrid>

      <ChartContainer>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={stats}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="safe" name="Safe Movements" fill="#2563eb" radius={[4, 4, 0, 0]} />
            <Bar dataKey="unsafe" name="Alerts Triggered" fill="#dc2626" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </StatsContainer>
  );
};

export default StatsDashboard;
