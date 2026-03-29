import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@/context/UserContext';
import { UserDetails } from '@/lib/bmiUtils';
import Logo from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, User, Scale, Ruler, Calendar, Activity, Sparkles, Heart, Zap } from 'lucide-react';
import { toast } from '@/components/ui/sonner';

const Index = () => {
  const navigate = useNavigate();
  const { setUserDetails, setIsLoggedIn } = useUser();
  const [step, setStep] = useState<'login' | 'details'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male' as 'male' | 'female',
    weight: '',
    height: '',
    activityLevel: 'moderate' as UserDetails['activityLevel'],
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password');
      return;
    }
    setIsLoggedIn(true);
    setStep('details');
    toast.success('Welcome to EATFITLY!');
  };

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.age || !formData.weight || !formData.height) {
      toast.error('Please fill in all fields');
      return;
    }

    const details: UserDetails = {
      name: formData.name,
      age: parseInt(formData.age),
      gender: formData.gender,
      weight: parseFloat(formData.weight),
      height: parseFloat(formData.height),
      activityLevel: formData.activityLevel,
    };

    setUserDetails(details);
    navigate('/bmi-result');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/15 rounded-full blur-[100px] animate-float" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/3 to-transparent rounded-full" />
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6 lg:px-12">
        <Logo size="md" />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles size={16} className="text-primary" />
          <span>Your personalized nutrition journey</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-col items-center justify-center px-4 py-8 lg:py-16">
        <div className="w-full max-w-lg">
          {step === 'login' ? (
            <div className="space-y-8 animate-fade-up">
              {/* Hero Text */}
              <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-xs font-medium text-primary mb-4">
                  <Zap size={14} /> AI-Free • Science-Based Nutrition
                </div>
                <h1 className="font-display text-4xl lg:text-5xl font-bold leading-tight">
                  We <span className="text-primary">🍳</span> Deliver
                  <br />
                  <span className="text-gradient">Fresh Food</span>
                </h1>
                <p className="text-muted-foreground text-lg max-w-sm mx-auto">
                  Calculate your BMI, get a diet plan, and order healthy meals — all in one place.
                </p>
              </div>

              <Card className="glass-card border border-primary/20 shadow-energy-lg">
                <CardHeader className="text-center space-y-4">
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                    <User size={32} className="text-primary" />
                  </div>
                  <CardTitle className="font-display text-3xl">Welcome Back!</CardTitle>
                  <CardDescription className="text-base">
                    Sign in to access your personalized diet plan
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                      />
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-14 text-lg font-semibold shadow-energy hover:shadow-energy-lg transition-all duration-300 hover:-translate-y-0.5"
                    >
                      Get Started
                      <ArrowRight className="ml-2" />
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-6 text-muted-foreground text-xs">
                <div className="flex items-center gap-1.5">
                  <Heart size={14} className="text-primary" />
                  <span>Science Based</span>
                </div>
                <div className="w-px h-4 bg-border" />
                <div className="flex items-center gap-1.5">
                  <Zap size={14} className="text-primary" />
                  <span>Instant Results</span>
                </div>
                <div className="w-px h-4 bg-border" />
                <div className="flex items-center gap-1.5">
                  <Scale size={14} className="text-primary" />
                  <span>Personalized</span>
                </div>
              </div>
            </div>
          ) : (
            <Card className="glass-card border border-primary/20 shadow-energy-lg animate-fade-up">
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                  <Activity size={32} className="text-primary" />
                </div>
                <CardTitle className="font-display text-3xl">Your Body Details</CardTitle>
                <CardDescription className="text-base">
                  We need this info to calculate your personalized plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitDetails} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <User size={16} className="text-primary" /> Full Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age" className="flex items-center gap-2">
                        <Calendar size={16} className="text-primary" /> Age
                      </Label>
                      <Input
                        id="age"
                        type="number"
                        placeholder="25"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <RadioGroup
                        value={formData.gender}
                        onValueChange={(v) => setFormData({ ...formData, gender: v as 'male' | 'female' })}
                        className="flex gap-4 h-12 items-center"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="male" id="male" />
                          <Label htmlFor="male" className="cursor-pointer">Male</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="female" id="female" />
                          <Label htmlFor="female" className="cursor-pointer">Female</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight" className="flex items-center gap-2">
                        <Scale size={16} className="text-primary" /> Weight (kg)
                      </Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        placeholder="70"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="height" className="flex items-center gap-2">
                        <Ruler size={16} className="text-primary" /> Height (cm)
                      </Label>
                      <Input
                        id="height"
                        type="number"
                        placeholder="175"
                        value={formData.height}
                        onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                        className="h-12 bg-input/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Activity size={16} className="text-primary" /> Activity Level
                    </Label>
                    <Select
                      value={formData.activityLevel}
                      onValueChange={(v) => setFormData({ ...formData, activityLevel: v as UserDetails['activityLevel'] })}
                    >
                      <SelectTrigger className="h-12 bg-input/50 border border-border focus:border-primary transition-all duration-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                        <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                        <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                        <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                        <SelectItem value="very_active">Very Active (hard exercise daily)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-14 text-lg font-semibold shadow-energy hover:shadow-energy-lg transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Calculate My BMI
                    <ArrowRight className="ml-2" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-6 text-sm text-muted-foreground">
        <p>© 2024 EATFITLY. Fuel your fitness journey.</p>
      </footer>
    </div>
  );
};

export default Index;
