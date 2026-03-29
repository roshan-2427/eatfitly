import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser, WeightGoal } from '@/context/UserContext';
import { calculateBMIResult, calculateCalorieNeeds } from '@/lib/bmiUtils';
import Logo from '@/components/Logo';
import ProgressSteps from '@/components/ProgressSteps';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, TrendingUp, TrendingDown, Target, Flame, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

const BMIResult = () => {
  const navigate = useNavigate();
  const { userDetails, bmiResult, setBmiResult, weightGoal, setWeightGoal, setDietPlan } = useUser();
  const [selectedGoal, setSelectedGoal] = useState<WeightGoal | null>(null);
  const [animateValue, setAnimateValue] = useState(false);

  useEffect(() => {
    if (!userDetails) {
      navigate('/');
      return;
    }
    const result = calculateBMIResult(userDetails);
    setBmiResult(result);
    setTimeout(() => setAnimateValue(true), 300);
  }, [userDetails, navigate, setBmiResult]);

  const handleContinue = () => {
    if (!selectedGoal || !userDetails) return;
    setWeightGoal(selectedGoal);

    const calories = calculateCalorieNeeds(userDetails, selectedGoal);
    const protein = Math.round(userDetails.weight * (selectedGoal === 'gain' ? 2.2 : 1.8));
    const fats = Math.round(calories * 0.25 / 9);
    const carbs = Math.round((calories - protein * 4 - fats * 9) / 4);

    const mealSplit = selectedGoal === 'gain'
      ? [
          { name: 'Breakfast', time: '8:00 AM', pct: 0.25, foods: ['Oatmeal with banana & peanut butter', 'Boiled eggs (3)', 'Glass of milk'] },
          { name: 'Mid-Morning Snack', time: '10:30 AM', pct: 0.1, foods: ['Handful of almonds & walnuts', 'Protein shake'] },
          { name: 'Lunch', time: '1:00 PM', pct: 0.3, foods: ['Brown rice / Roti (2)', 'Chicken curry / Paneer', 'Dal & vegetables'] },
          { name: 'Evening Snack', time: '4:30 PM', pct: 0.1, foods: ['Sprouts chaat', 'Banana shake'] },
          { name: 'Dinner', time: '7:30 PM', pct: 0.25, foods: ['Chapati (2) with dal', 'Grilled fish / Egg curry', 'Mixed salad'] },
        ]
      : [
          { name: 'Breakfast', time: '8:00 AM', pct: 0.25, foods: ['Moong dal chilla', 'Green tea', 'Fruit bowl'] },
          { name: 'Mid-Morning Snack', time: '10:30 AM', pct: 0.1, foods: ['Greek yogurt', 'Handful of walnuts'] },
          { name: 'Lunch', time: '1:00 PM', pct: 0.3, foods: ['Brown rice / Roti (1)', 'Grilled chicken / Paneer tikka', 'Mixed vegetables'] },
          { name: 'Evening Snack', time: '4:30 PM', pct: 0.1, foods: ['Sprouts salad', 'Green tea'] },
          { name: 'Dinner', time: '7:30 PM', pct: 0.25, foods: ['Soup', 'Grilled fish / Egg white omelette', 'Steamed vegetables'] },
        ];

    setDietPlan({
      dailyCalories: calories,
      protein,
      carbs,
      fats,
      meals: mealSplit.map(m => ({
        name: m.name,
        time: m.time,
        calories: Math.round(calories * m.pct),
        foods: m.foods,
      })),
    });
    navigate('/diet-plan');
  };

  if (!bmiResult || !userDetails) return null;

  const getBMICategoryInfo = () => {
    switch (bmiResult.category) {
      case 'underweight':
        return { color: 'text-blue-500', bg: 'bg-blue-500/10', message: 'You are underweight' };
      case 'normal':
        return { color: 'text-success', bg: 'bg-success/10', message: 'You have a healthy weight' };
      case 'overweight':
        return { color: 'text-warning', bg: 'bg-warning/10', message: 'You are overweight' };
      case 'obese':
        return { color: 'text-destructive', bg: 'bg-destructive/10', message: 'You are in the obese range' };
    }
  };

  const categoryInfo = getBMICategoryInfo();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6 lg:px-12">
        <Logo size="md" />
      </header>

      {/* Progress */}
      <ProgressSteps currentStep={1} steps={['Details', 'BMI Result', 'Diet Plan', 'Order Food']} />

      {/* Main Content */}
      <main className="relative z-10 flex flex-col items-center px-4 py-8">
        <div className="w-full max-w-2xl space-y-8">
          {/* BMI Result Card */}
          <Card className="glass-card border-2 border-primary/20 shadow-energy-lg animate-fade-up overflow-hidden">
            <CardHeader className="text-center pb-2">
              <CardTitle className="font-display text-2xl">Hello, {userDetails.name}!</CardTitle>
              <CardDescription>Here's your Body Mass Index result</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex flex-col items-center">
                {/* BMI Circle */}
                <div className="relative w-48 h-48 mb-6">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 animate-pulse-glow" />
                  <div className="absolute inset-4 rounded-full bg-card flex flex-col items-center justify-center shadow-xl">
                    <span className={cn(
                      'font-display text-5xl font-bold transition-all duration-1000',
                      animateValue ? 'opacity-100 scale-100' : 'opacity-0 scale-75',
                      categoryInfo.color
                    )}>
                      {bmiResult.bmi}
                    </span>
                    <span className="text-sm text-muted-foreground mt-1">BMI</span>
                  </div>
                </div>

                {/* Category Badge */}
                <div className={cn(
                  'px-6 py-3 rounded-full font-semibold text-lg capitalize mb-4',
                  categoryInfo.bg,
                  categoryInfo.color
                )}>
                  {categoryInfo.message}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 w-full mt-4">
                  <div className="text-center p-4 rounded-xl bg-muted/50">
                    <Scale size={24} className="mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{userDetails.weight}</p>
                    <p className="text-xs text-muted-foreground">kg</p>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-muted/50">
                    <Target size={24} className="mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{bmiResult.healthyWeightRange.min}-{bmiResult.healthyWeightRange.max}</p>
                    <p className="text-xs text-muted-foreground">Healthy Range (kg)</p>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-muted/50">
                    <Flame size={24} className="mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{bmiResult.calorieNeeds}</p>
                    <p className="text-xs text-muted-foreground">Daily Calories</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Goal Selection */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl text-center">What's your goal?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setSelectedGoal('loss')}
                className={cn(
                  'p-6 rounded-2xl border-2 transition-all duration-300 text-left hover-lift',
                  selectedGoal === 'loss'
                    ? 'border-primary bg-primary/10 shadow-energy'
                    : 'border-border bg-card hover:border-primary/50'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'w-14 h-14 rounded-xl flex items-center justify-center transition-colors',
                    selectedGoal === 'loss' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  )}>
                    <TrendingDown size={28} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold">Weight Loss</h3>
                    <p className="text-sm text-muted-foreground">Burn fat & get lean</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedGoal('gain')}
                className={cn(
                  'p-6 rounded-2xl border-2 transition-all duration-300 text-left hover-lift',
                  selectedGoal === 'gain'
                    ? 'border-primary bg-primary/10 shadow-energy'
                    : 'border-border bg-card hover:border-primary/50'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'w-14 h-14 rounded-xl flex items-center justify-center transition-colors',
                    selectedGoal === 'gain' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                  )}>
                    <TrendingUp size={28} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold">Weight Gain</h3>
                    <p className="text-sm text-muted-foreground">Build muscle & mass</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={!selectedGoal}
            size="lg"
            className="w-full h-14 text-lg font-semibold shadow-energy hover:shadow-energy-lg transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate My Diet Plan
            <ArrowRight className="ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
};

export default BMIResult;
