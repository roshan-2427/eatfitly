 import { useEffect } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { useUser } from '@/context/UserContext';
 import Logo from '@/components/Logo';
 import ProgressSteps from '@/components/ProgressSteps';
 import { Button } from '@/components/ui/button';
 import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
 import { ArrowRight, Flame, Beef, Wheat, Droplet, Clock, UtensilsCrossed } from 'lucide-react';
 import { cn } from '@/lib/utils';
 
 const DietPlan = () => {
   const navigate = useNavigate();
   const { userDetails, dietPlan, weightGoal, targetWeight } = useUser();
 
   useEffect(() => {
     if (!userDetails || !dietPlan) {
       navigate('/');
     }
   }, [userDetails, dietPlan, navigate]);
 
   if (!dietPlan || !userDetails) return null;
 
   const macros = [
     { icon: Flame, label: 'Calories', value: dietPlan.dailyCalories, unit: 'kcal', color: 'text-orange-500', bg: 'bg-orange-500/10' },
     { icon: Beef, label: 'Protein', value: dietPlan.protein, unit: 'g', color: 'text-red-500', bg: 'bg-red-500/10' },
     { icon: Wheat, label: 'Carbs', value: dietPlan.carbs, unit: 'g', color: 'text-amber-500', bg: 'bg-amber-500/10' },
     { icon: Droplet, label: 'Fats', value: dietPlan.fats, unit: 'g', color: 'text-blue-500', bg: 'bg-blue-500/10' },
   ];
 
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
       <ProgressSteps currentStep={2} steps={['Details', 'BMI Result', 'Diet Plan', 'Order Food']} />
 
       {/* Main Content */}
       <main className="relative z-10 flex flex-col items-center px-4 py-8">
         <div className="w-full max-w-4xl space-y-8">
           {/* Header */}
           <div className="text-center space-y-2 animate-fade-up">
             <div className={cn(
               'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-2',
             weightGoal === 'loss' ? 'bg-primary/10 text-primary' : 'bg-success/10 text-success'
             )}>
               {weightGoal === 'loss' ? 'Weight Loss Plan' : 'Weight Gain Plan'}
             </div>
              <h1 className="font-display text-3xl lg:text-4xl font-bold">
                Your Personalized Diet Plan
              </h1>
              <p className="text-muted-foreground">
                Designed for {userDetails.name} to reach {targetWeight ? `${targetWeight} kg` : (weightGoal === 'loss' ? 'a leaner body' : 'a stronger build')}
              </p>
              {targetWeight && (
                <p className="text-sm text-primary font-medium">
                  Current: {userDetails.weight} kg → Target: {targetWeight} kg ({Math.abs(userDetails.weight - targetWeight).toFixed(1)} kg to {weightGoal})
                </p>
              )}
           </div>
 
           {/* Macros Grid */}
           <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
             {macros.map((macro, index) => (
               <Card
                 key={macro.label}
                 className="glass-card border-2 border-primary/10 hover:border-primary/30 transition-all duration-300 hover-lift animate-fade-up"
                 style={{ animationDelay: `${index * 100}ms` }}
               >
                 <CardContent className="p-4 text-center">
                   <div className={cn('w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center', macro.bg)}>
                     <macro.icon size={24} className={macro.color} />
                   </div>
                   <p className="text-3xl font-bold font-display">{macro.value}</p>
                   <p className="text-xs text-muted-foreground">{macro.unit}</p>
                   <p className="text-sm font-medium mt-1">{macro.label}</p>
                 </CardContent>
               </Card>
             ))}
           </div>
 
           {/* Meal Plan */}
           <Card className="glass-card border-2 border-primary/20 shadow-energy animate-fade-up" style={{ animationDelay: '400ms' }}>
             <CardHeader>
               <CardTitle className="font-display text-2xl flex items-center gap-2">
                 <UtensilsCrossed className="text-primary" />
                 Daily Meal Plan
               </CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               {dietPlan.meals.map((meal, index) => (
                 <div
                   key={meal.name}
                   className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all duration-300 border border-border/50"
                 >
                   <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-primary/10 flex flex-col items-center justify-center">
                     <Clock size={20} className="text-primary mb-1" />
                     <span className="text-xs font-medium">{meal.time}</span>
                   </div>
                   <div className="flex-grow">
                     <div className="flex items-center justify-between mb-1">
                       <h3 className="font-display font-semibold text-lg">{meal.name}</h3>
                       <span className="text-sm font-medium text-primary">{meal.calories} kcal</span>
                     </div>
                     <p className="text-sm text-muted-foreground">
                       {meal.foods.join(' • ')}
                     </p>
                   </div>
                 </div>
               ))}
             </CardContent>
           </Card>
 
           {/* Tips */}
           <div className="bg-secondary/10 rounded-2xl p-6 border border-secondary/30 animate-fade-up" style={{ animationDelay: '500ms' }}>
             <h3 className="font-display font-semibold text-lg mb-3 flex items-center gap-2">
               <span className="text-2xl">💡</span> Pro Tips
             </h3>
             <ul className="space-y-2 text-sm text-muted-foreground">
               <li className="flex items-start gap-2">
                 <span className="text-primary">•</span>
                 Drink at least 8 glasses of water daily
               </li>
               <li className="flex items-start gap-2">
                 <span className="text-primary">•</span>
                 {weightGoal === 'loss' ? 'Eat slowly and mindfully to avoid overeating' : 'Include healthy snacks between meals'}
               </li>
               <li className="flex items-start gap-2">
                 <span className="text-primary">•</span>
                 Get 7-8 hours of quality sleep for optimal results
               </li>
             </ul>
           </div>
 
            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button
                onClick={() => navigate('/diet-tracking')}
                variant="outline"
                size="lg"
                className="h-14 text-lg font-semibold border-primary/30 hover:bg-primary/10 transition-all duration-300"
              >
                📊 Track My Progress
              </Button>
              <Button
                onClick={() => navigate('/order-food')}
                size="lg"
                className="h-14 text-lg font-semibold shadow-energy hover:shadow-energy-lg transition-all duration-300 hover:-translate-y-0.5"
              >
                Order Healthy Meals
                <ArrowRight className="ml-2" />
              </Button>
            </div>
         </div>
       </main>
     </div>
   );
 };
 
 export default DietPlan;