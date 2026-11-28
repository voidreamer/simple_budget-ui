import React from 'react';
import { useBudget } from '../../../contexts/BudgetContext';
import { useTheme } from '../../../contexts/ThemeContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../../ui/card';
import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react';
import { formatMoney } from '../../../lib/utils';

const BudgetOverview = () => {
  const { state } = useBudget();
  const { isDarkMode } = useTheme();
  const { categories } = state;

  // Transform data for charts
  const chartData = Object.entries(categories).map(([name, data]) => ({
    name,
    Budget: data.budget,
    Allotted: data.items.reduce((sum, item) => sum + item.allotted, 0),
    Spending: data.items.reduce((sum, item) => sum + item.spending, 0),
  }));

  // Calculate totals
  const totals = Object.values(categories).reduce((acc, category) => {
    const categorySpending = category.items.reduce((sum, item) => sum + item.spending, 0);
    const categoryBudget = category.budget;
    
    return {
      totalBudget: acc.totalBudget + categoryBudget,
      totalSpending: acc.totalSpending + categorySpending
    };
  }, { totalBudget: 0, totalSpending: 0 });

  const remaining = totals.totalBudget - totals.totalSpending;
  const spendingPercentage = totals.totalBudget > 0 
    ? Math.round((totals.totalSpending / totals.totalBudget) * 100) 
    : 0;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">Budget overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-muted/40 border border-border rounded-xl shadow-none">
          <CardContent className="p-4 flex items-center space-x-4">
            <div className="p-3 rounded-full bg-primary/10">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatMoney(totals.totalBudget)}
              </p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-muted/40 border border-border rounded-xl shadow-none">
          <CardContent className="p-4 flex items-center space-x-4">
            <div className="p-3 rounded-full bg-warning/10">
              <TrendingDown className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Spending</p>
              <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatMoney(totals.totalSpending)}
              </p>
              <p className="text-sm text-muted-foreground">{spendingPercentage}% of budget</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-muted/40 border border-border rounded-xl shadow-none">
          <CardContent className="p-4 flex items-center space-x-4">
            <div className={`p-3 rounded-full ${remaining >= 0 ? 'bg-success/10' : 'bg-destructive/10'}`}>
              <TrendingUp className={`h-6 w-6 ${remaining >= 0 ? 'text-success' : 'text-destructive'}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Remaining</p>
              <p className={`text-2xl font-semibold tracking-tight tabular-nums ${
                remaining >= 0 ? 'text-success' : 'text-destructive'
              }`}>
                {formatMoney(remaining)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card className="w-full bg-transparent border-0 shadow-none">
        <CardContent className="p-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  vertical={false}
                  stroke={isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}
                />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  formatter={(value) => formatMoney(value)} 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '0.75rem',
                    color: 'hsl(var(--popover-foreground))'
                  }}
                  cursor={{ fill: 'hsl(var(--muted))' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Budget" fill="hsl(var(--primary))" name="Total Budget" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Allotted" fill="hsl(var(--primary) / 0.45)" name="Allotted" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Spending" fill="hsl(var(--warning))" name="Actual Spending" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BudgetOverview;