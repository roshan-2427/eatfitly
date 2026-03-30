import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@/context/UserContext';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/sonner';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import {
  ArrowLeft, Plus, Flame, Beef, Wheat, Droplet,
  TrendingDown, TrendingUp, Target, Calendar, Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DailyLog {
  date: string;
  caloriesConsumed: number;
  weight: number;
  protein: number;
  carbs: number;
  fats: number;
}

const DietTracking = () => {
  const navigate = useNavigate();
  const { userDetails, dietPlan, weightGoal, targetWeight } = useUser();
  const [logs, setLogs] = useState<DailyLog[]>(() => {
    const saved = localStorage.getItem('dietLogs');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAddLog, setShowAddLog] = useState(false);
  const [logForm, setLogForm] = useState({
    caloriesConsumed: '',
    weight: '',
    protein: '',
    carbs: '',
    fats: '',
  });

  useEffect(() => {
    if (!userDetails || !dietPlan) {
      navigate('/');
    }
  }, [userDetails, dietPlan, navigate]);

  useEffect(() => {
    localStorage.setItem('dietLogs', JSON.stringify(logs));
  }, [logs]);

  if (!dietPlan || !userDetails) return null;

  const handleAddLog = () => {
    const calories = parseInt(logForm.caloriesConsumed);
    const weight = parseFloat(logForm.weight);
    if (!calories || !weight) {
      toast.error('Please enter at least calories and weight');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const newLog: DailyLog = {
      date: today,
      caloriesConsumed: calories,
      weight,
      protein: parseInt(logForm.protein) || 0,
      carbs: parseInt(logForm.carbs) || 0,
      fats: parseInt(logForm.fats) || 0,
    };

    setLogs(prev => {
      const existing = prev.findIndex(l => l.date === today);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = newLog;
        return updated;
      }
      return [...prev, newLog];
    });
    setShowAddLog(false);
    setLogForm({ caloriesConsumed: '', weight: '', protein: '', carbs: '', fats: '' });
    toast.success('Daily log saved!');
  };

  // Chart data
  const last7Days = logs.slice(-7);
  const calorieChartData = last7Days.map(log => ({
    date: new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    consumed: log.caloriesConsumed,
    target: dietPlan.dailyCalories,
  }));

  const weightChartData = logs.map(log => ({
    date: new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    weight: log.weight,
    target: targetWeight || userDetails.weight,
  }));

  const latestLog = logs[logs.length - 1];
  const macroData = latestLog ? [
    { name: 'Protein', value: latestLog.protein, color: 'hsl(0, 72%, 51%)' },
    { name: 'Carbs', value: latestLog.carbs, color: 'hsl(40, 100%, 50%)' },
    { name: 'Fats', value: latestLog.fats, color: 'hsl(210, 72%, 51%)' },
  ] : [
    { name: 'Protein', value: dietPlan.protein, color: 'hsl(0, 72%, 51%)' },
    { name: 'Carbs', value: dietPlan.carbs, color: 'hsl(40, 100%, 50%)' },
    { name: 'Fats', value: dietPlan.fats, color: 'hsl(210, 72%, 51%)' },
  ];

  const calorieProgress = latestLog
    ? Math.round((latestLog.caloriesConsumed / dietPlan.dailyCalories) * 100)
    : 0;

  const weightProgress = targetWeight && latestLog
    ? Math.round(
        (Math.abs(userDetails.weight - latestLog.weight) /
          Math.abs(userDetails.weight - targetWeight)) * 100
      )
    : 0;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6 lg:px-12">
        <Logo size="md" />
        <Button variant="outline" size="sm" onClick={() => navigate('/diet-plan')}>
          <ArrowLeft size={16} className="mr-2" /> Back to Plan
        </Button>
      </header>

      {/* Main */}
      <main className="relative z-10 px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-2 animate-fade-up">
            <h1 className="font-display text-3xl lg:text-4xl font-bold">
              Diet <span className="text-gradient">Tracking</span>
            </h1>
            <p className="text-muted-foreground">
              Track your progress towards {targetWeight ? `${targetWeight} kg` : 'your goal'}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
            <Card className="glass-card border border-primary/20">
              <CardContent className="p-4 text-center">
                <Scale size={24} className="mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{latestLog?.weight || userDetails.weight}</p>
                <p className="text-xs text-muted-foreground">Current (kg)</p>
              </CardContent>
            </Card>
            <Card className="glass-card border border-primary/20">
              <CardContent className="p-4 text-center">
                <Target size={24} className="mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{targetWeight || '—'}</p>
                <p className="text-xs text-muted-foreground">Target (kg)</p>
              </CardContent>
            </Card>
            <Card className="glass-card border border-primary/20">
              <CardContent className="p-4 text-center">
                <Flame size={24} className="mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{dietPlan.dailyCalories}</p>
                <p className="text-xs text-muted-foreground">Daily Target (kcal)</p>
              </CardContent>
            </Card>
            <Card className="glass-card border border-primary/20">
              <CardContent className="p-4 text-center">
                {weightGoal === 'loss' ? (
                  <TrendingDown size={24} className="mx-auto mb-2 text-primary" />
                ) : (
                  <TrendingUp size={24} className="mx-auto mb-2 text-primary" />
                )}
                <p className="text-2xl font-bold">{weightProgress}%</p>
                <p className="text-xs text-muted-foreground">Goal Progress</p>
              </CardContent>
            </Card>
          </div>

          {/* Add Daily Log */}
          <div className="animate-fade-up" style={{ animationDelay: '200ms' }}>
            {!showAddLog ? (
              <Button
                onClick={() => setShowAddLog(true)}
                className="w-full h-14 text-lg font-semibold shadow-energy"
              >
                <Plus className="mr-2" /> Log Today's Diet
              </Button>
            ) : (
              <Card className="glass-card border-2 border-primary/20">
                <CardHeader>
                  <CardTitle className="font-display text-xl flex items-center gap-2">
                    <Calendar className="text-primary" /> Today's Log
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Flame size={14} className="text-primary" /> Calories Consumed
                      </Label>
                      <Input
                        type="number"
                        placeholder="e.g. 1800"
                        value={logForm.caloriesConsumed}
                        onChange={e => setLogForm({ ...logForm, caloriesConsumed: e.target.value })}
                        className="h-12 bg-input/50 border-border focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Scale size={14} className="text-primary" /> Today's Weight (kg)
                      </Label>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 72.5"
                        value={logForm.weight}
                        onChange={e => setLogForm({ ...logForm, weight: e.target.value })}
                        className="h-12 bg-input/50 border-border focus:border-primary"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Beef size={14} className="text-red-500" /> Protein (g)
                      </Label>
                      <Input
                        type="number"
                        placeholder={`${dietPlan.protein}`}
                        value={logForm.protein}
                        onChange={e => setLogForm({ ...logForm, protein: e.target.value })}
                        className="h-10 bg-input/50 border-border focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Wheat size={14} className="text-amber-500" /> Carbs (g)
                      </Label>
                      <Input
                        type="number"
                        placeholder={`${dietPlan.carbs}`}
                        value={logForm.carbs}
                        onChange={e => setLogForm({ ...logForm, carbs: e.target.value })}
                        className="h-10 bg-input/50 border-border focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Droplet size={14} className="text-blue-500" /> Fats (g)
                      </Label>
                      <Input
                        type="number"
                        placeholder={`${dietPlan.fats}`}
                        value={logForm.fats}
                        onChange={e => setLogForm({ ...logForm, fats: e.target.value })}
                        className="h-10 bg-input/50 border-border focus:border-primary"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={handleAddLog} className="flex-grow shadow-energy">
                      Save Log
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddLog(false)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Calorie Intake vs Target */}
            <Card className="glass-card border border-primary/20 animate-fade-up" style={{ animationDelay: '300ms' }}>
              <CardHeader>
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Flame className="text-primary" size={20} /> Calories: Intake vs Target
                </CardTitle>
              </CardHeader>
              <CardContent>
                {calorieChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={calorieChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(30 8% 18%)" />
                      <XAxis dataKey="date" tick={{ fill: 'hsl(30 15% 55%)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(30 15% 55%)', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: 'hsl(30 8% 11%)',
                          border: '1px solid hsl(30 8% 18%)',
                          borderRadius: '12px',
                          color: 'hsl(40 20% 95%)',
                        }}
                      />
                      <Bar dataKey="consumed" fill="hsl(40 100% 50%)" radius={[6, 6, 0, 0]} name="Consumed" />
                      <Bar dataKey="target" fill="hsl(30 8% 25%)" radius={[6, 6, 0, 0]} name="Target" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                    <p>No data yet. Log your first day!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Macro Breakdown */}
            <Card className="glass-card border border-primary/20 animate-fade-up" style={{ animationDelay: '400ms' }}>
              <CardHeader>
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Beef className="text-primary" size={20} /> Macro Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="50%" height={200}>
                    <PieChart>
                      <Pie
                        data={macroData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: 'hsl(30 8% 11%)',
                          border: '1px solid hsl(30 8% 18%)',
                          borderRadius: '12px',
                          color: 'hsl(40 20% 95%)',
                        }}
                        formatter={(value: number) => [`${value}g`]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-3 flex-grow">
                    {macroData.map(m => (
                      <div key={m.name} className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: m.color }} />
                        <div className="flex-grow">
                          <p className="text-sm font-medium">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.value}g</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weight Progress */}
            <Card className="glass-card border border-primary/20 lg:col-span-2 animate-fade-up" style={{ animationDelay: '500ms' }}>
              <CardHeader>
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Scale className="text-primary" size={20} /> Weight Progress
                  {targetWeight && (
                    <span className="text-sm font-normal text-muted-foreground ml-auto">
                      Target: {targetWeight} kg
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weightChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={weightChartData}>
                      <defs>
                        <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(40 100% 50%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(40 100% 50%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(30 8% 18%)" />
                      <XAxis dataKey="date" tick={{ fill: 'hsl(30 15% 55%)', fontSize: 12 }} />
                      <YAxis
                        domain={['auto', 'auto']}
                        tick={{ fill: 'hsl(30 15% 55%)', fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: 'hsl(30 8% 11%)',
                          border: '1px solid hsl(30 8% 18%)',
                          borderRadius: '12px',
                          color: 'hsl(40 20% 95%)',
                        }}
                        formatter={(value: number) => [`${value} kg`]}
                      />
                      <Area
                        type="monotone"
                        dataKey="weight"
                        stroke="hsl(40 100% 50%)"
                        strokeWidth={3}
                        fill="url(#weightGradient)"
                        name="Weight"
                      />
                      <Line
                        type="monotone"
                        dataKey="target"
                        stroke="hsl(142 76% 36%)"
                        strokeWidth={2}
                        strokeDasharray="8 4"
                        dot={false}
                        name="Target"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-muted-foreground">
                    <p>Start logging to see your weight progress!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Calorie Progress Ring */}
          {latestLog && (
            <Card className="glass-card border border-primary/20 animate-fade-up" style={{ animationDelay: '600ms' }}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold">Today's Calorie Progress</h3>
                    <p className="text-muted-foreground text-sm mt-1">
                      {latestLog.caloriesConsumed} / {dietPlan.dailyCalories} kcal consumed
                    </p>
                    <div className="mt-3 w-full bg-muted rounded-full h-4 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-1000',
                          calorieProgress > 100 ? 'bg-destructive' : 'bg-primary'
                        )}
                        style={{ width: `${Math.min(calorieProgress, 100)}%` }}
                      />
                    </div>
                    <p className={cn(
                      'text-sm mt-2 font-medium',
                      calorieProgress > 100 ? 'text-destructive' : 'text-primary'
                    )}>
                      {calorieProgress > 100
                        ? `⚠️ ${calorieProgress - 100}% over target!`
                        : `${calorieProgress}% of daily goal`
                      }
                    </p>
                  </div>
                  <div className="text-6xl font-display font-bold text-primary">
                    {calorieProgress}%
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Log History */}
          {logs.length > 0 && (
            <Card className="glass-card border border-primary/20 animate-fade-up" style={{ animationDelay: '700ms' }}>
              <CardHeader>
                <CardTitle className="font-display text-lg flex items-center gap-2">
                  <Calendar className="text-primary" size={20} /> Log History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {[...logs].reverse().map((log, i) => (
                    <div
                      key={log.date}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {new Date(log.date).toLocaleDateString('en-IN', {
                            weekday: 'short', day: 'numeric', month: 'short',
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          P: {log.protein}g • C: {log.carbs}g • F: {log.fats}g
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">{log.caloriesConsumed} kcal</p>
                        <p className="text-xs text-muted-foreground">{log.weight} kg</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default DietTracking;
