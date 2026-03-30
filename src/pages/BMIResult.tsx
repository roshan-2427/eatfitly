import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser, WeightGoal } from '@/context/UserContext';
import { calculateBMIResult, calculateCalorieNeeds } from '@/lib/bmiUtils';
import Logo from '@/components/Logo';
import ProgressSteps from '@/components/ProgressSteps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, TrendingUp, TrendingDown, Target, Flame, Scale, Crosshair } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/sonner';

const BMIResult = () => {
  const navigate = useNavigate();
  const { userDetails, bmiResult, setBmiResult, weightGoal, setWeightGoal, setTargetWeight, setDietPlan } = useUser();
  const [selectedGoal, setSelectedGoal] = useState<WeightGoal | null>(null);
  const [targetWeightInput, setTargetWeightInput] = useState('');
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

    const tw = parseFloat(targetWeightInput);
    if (!tw || tw <= 0) {
      toast.error('Please enter a valid target weight');
      return;
    }

    if (selectedGoal === 'loss' && tw >= userDetails.weight) {
      toast.error('Target weight should be less than your current weight for weight loss');
      return;
    }
    if (selectedGoal === 'gain' && tw <= userDetails.weight) {
      toast.error('Target weight should be more than your current weight for weight gain');
      return;
    }

    setWeightGoal(selectedGoal);
    setTargetWeight(tw);

    // Calculate calories based on target weight difference
    const weightDiff = Math.abs(tw - userDetails.weight);
    const baseCalories = calculateCalorieNeeds(userDetails, 'maintain');
    
    // More aggressive deficit/surplus for bigger weight differences
    let calorieAdjustment: number;
    if (weightDiff <= 5) {
      calorieAdjustment = 300;
    } else if (weightDiff <= 10) {
      calorieAdjustment = 500;
    } else if (weightDiff <= 20) {
      calorieAdjustment = 700;
    } else {
      calorieAdjustment = 900;
    }

    const calories = selectedGoal === 'gain'
      ? Math.round(baseCalories + calorieAdjustment)
      : Math.round(Math.max(1200, baseCalories - calorieAdjustment));

    const protein = Math.round(tw * (selectedGoal === 'gain' ? 2.2 : 1.8));
    const fats = Math.round(calories * 0.25 / 9);
    const carbs = Math.round((calories - protein * 4 - fats * 9) / 4);

    // Estimated weeks to reach target
    const weeksToGoal = Math.round(weightDiff / (selectedGoal === 'gain' ? 0.5 : 0.75));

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

          {/* Target Weight Input - appears after goal selection */}
          {selectedGoal && (
            <Card className="glass-card border-2 border-primary/20 animate-fade-up overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Crosshair size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">Set Your Target Weight</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedGoal === 'loss'
                        ? `Current: ${userDetails.weight} kg — Enter a weight below this`
                        : `Current: ${userDetails.weight} kg — Enter a weight above this`
                      }
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-grow space-y-2">
                    <Label htmlFor="targetWeight" className="flex items-center gap-2">
                      <Target size={16} className="text-primary" /> Target Weight (kg)
                    </Label>
                    <Input
                      id="targetWeight"
                      type="number"
                      step="0.5"
                      placeholder={selectedGoal === 'loss' ? `e.g. ${Math.round(userDetails.weight - 10)}` : `e.g. ${Math.round(userDetails.weight + 10)}`}
                      value={targetWeightInput}
                      onChange={(e) => setTargetWeightInput(e.target.value)}
                      className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                    />
                  </div>
                  {targetWeightInput && parseFloat(targetWeightInput) > 0 && (
                    <div className="text-center p-3 rounded-xl bg-primary/10 min-w-[100px] animate-fade-up">
                      <p className="text-2xl font-bold text-primary">
                        {Math.abs(parseFloat(targetWeightInput) - userDetails.weight).toFixed(1)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        kg to {selectedGoal === 'loss' ? 'lose' : 'gain'}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        ~{Math.round(Math.abs(parseFloat(targetWeightInput) - userDetails.weight) / (selectedGoal === 'gain' ? 0.5 : 0.75))} weeks
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            disabled={!selectedGoal || !targetWeightInput}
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
