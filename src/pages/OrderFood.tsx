 import { useEffect, useState } from 'react';
 import { useNavigate } from 'react-router-dom';
 import { useUser } from '@/context/UserContext';
 import Logo from '@/components/Logo';
 import ProgressSteps from '@/components/ProgressSteps';
 import { Button } from '@/components/ui/button';
 import { Card, CardContent } from '@/components/ui/card';
 import { Input } from '@/components/ui/input';
 import { Badge } from '@/components/ui/badge';
 import { toast } from '@/components/ui/sonner';
 import { Plus, Minus, ShoppingCart, Trash2, Flame, Check, Truck, MapPin } from 'lucide-react';
 import { cn } from '@/lib/utils';
 
const foodItems = [
  { id: '1', name: 'Grilled Chicken Breast', price: 249, calories: 280, image: '🍗', category: 'Protein', tags: ['high-protein', 'low-carb'] },
  { id: '2', name: 'Quinoa Power Bowl', price: 199, calories: 420, image: '🥗', category: 'Bowls', tags: ['vegan', 'high-fiber'] },
  { id: '3', name: 'Salmon & Vegetables', price: 349, calories: 380, image: '🐟', category: 'Protein', tags: ['omega-3', 'keto'] },
  { id: '4', name: 'Greek Yogurt Parfait', price: 149, calories: 220, image: '🍨', category: 'Snacks', tags: ['breakfast', 'protein'] },
  { id: '5', name: 'Lean Beef Steak', price: 399, calories: 450, image: '🥩', category: 'Protein', tags: ['high-protein', 'iron'] },
  { id: '6', name: 'Mixed Green Salad', price: 129, calories: 150, image: '🥬', category: 'Salads', tags: ['low-cal', 'vegan'] },
  { id: '7', name: 'Brown Rice & Chicken', price: 179, calories: 520, image: '🍚', category: 'Bowls', tags: ['meal-prep', 'balanced'] },
  { id: '8', name: 'Protein Smoothie', price: 119, calories: 320, image: '🥤', category: 'Drinks', tags: ['post-workout', 'protein'] },
  { id: '9', name: 'Avocado Toast', price: 159, calories: 350, image: '🥑', category: 'Breakfast', tags: ['healthy-fats', 'fiber'] },
  { id: '10', name: 'Egg White Omelette', price: 139, calories: 180, image: '🍳', category: 'Breakfast', tags: ['low-cal', 'protein'] },
  { id: '11', name: 'Sweet Potato Bowl', price: 169, calories: 380, image: '🍠', category: 'Bowls', tags: ['complex-carbs', 'vegan'] },
  { id: '12', name: 'Grilled Fish Tacos', price: 279, calories: 420, image: '🌮', category: 'Mains', tags: ['omega-3', 'balanced'] },
  // Indian foods
  { id: '13', name: 'Dal Tadka', price: 129, calories: 250, image: '🍲', category: 'Indian', tags: ['protein', 'vegan'] },
  { id: '14', name: 'Paneer Tikka', price: 199, calories: 320, image: '🧀', category: 'Indian', tags: ['high-protein', 'vegetarian'] },
  { id: '15', name: 'Palak Paneer', price: 189, calories: 290, image: '🥬', category: 'Indian', tags: ['protein', 'iron'] },
  { id: '16', name: 'Chole (Chickpea Curry)', price: 139, calories: 310, image: '🫘', category: 'Indian', tags: ['high-fiber', 'protein'] },
  { id: '17', name: 'Rajma Chawal', price: 149, calories: 480, image: '🍛', category: 'Indian', tags: ['protein', 'balanced'] },
  { id: '18', name: 'Tandoori Chicken', price: 269, calories: 350, image: '🍗', category: 'Indian', tags: ['high-protein', 'low-carb'] },
  { id: '19', name: 'Moong Dal Chilla', price: 99, calories: 200, image: '🥞', category: 'Indian', tags: ['protein', 'low-cal'] },
  { id: '20', name: 'Soya Keema', price: 159, calories: 280, image: '🍖', category: 'Indian', tags: ['high-protein', 'vegan'] },
  { id: '21', name: 'Egg Curry', price: 149, calories: 300, image: '🥚', category: 'Indian', tags: ['protein', 'balanced'] },
  { id: '22', name: 'Chicken Biryani', price: 219, calories: 550, image: '🍚', category: 'Indian', tags: ['high-protein', 'meal'] },
  { id: '23', name: 'Masoor Dal & Roti', price: 119, calories: 350, image: '🫓', category: 'Indian', tags: ['protein', 'fiber'] },
  { id: '24', name: 'Sprouts Salad', price: 89, calories: 180, image: '🌱', category: 'Salads', tags: ['protein', 'low-cal'] },
];
 
 const categories = ['All', 'Protein', 'Indian', 'Bowls', 'Salads', 'Breakfast', 'Snacks', 'Drinks', 'Mains'];
 
 const OrderFood = () => {
   const navigate = useNavigate();
   const { userDetails, dietPlan, cart, addToCart, removeFromCart, updateQuantity, clearCart } = useUser();
   const [selectedCategory, setSelectedCategory] = useState('All');
   const [showCart, setShowCart] = useState(false);
   const [address, setAddress] = useState('');
   const [orderPlaced, setOrderPlaced] = useState(false);
 
   useEffect(() => {
     if (!userDetails || !dietPlan) {
       navigate('/');
     }
   }, [userDetails, dietPlan, navigate]);
 
   const filteredItems = selectedCategory === 'All'
     ? foodItems
     : foodItems.filter(item => item.category === selectedCategory);
 
    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const cartCalories = cart.reduce((sum, item) => sum + item.calories * item.quantity, 0);
    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const dailyTarget = dietPlan?.dailyCalories || 0;
    const isOverCalories = cartCalories > dailyTarget && dailyTarget > 0;

    const handleAddToCart = (item: typeof foodItems[0]) => {
      const newCalories = cartCalories + item.calories;
      if (dailyTarget > 0 && newCalories > dailyTarget) {
        toast.warning(`⚠️ Adding this takes your cart to ${newCalories} kcal — exceeds your daily target of ${dailyTarget} kcal!`);
      }
      addToCart({ ...item });
    };

    const handleUpdateQuantity = (id: string, newQty: number) => {
      const item = cart.find(c => c.id === id);
      if (item && newQty > item.quantity) {
        const newCalories = cartCalories + item.calories;
        if (dailyTarget > 0 && newCalories > dailyTarget) {
          toast.warning(`⚠️ Cart will be ${newCalories} kcal — exceeds your daily target of ${dailyTarget} kcal!`);
        }
      }
      updateQuantity(id, newQty);
    };

   const handlePlaceOrder = () => {
     if (cart.length === 0) {
       toast.error('Your cart is empty!');
       return;
     }
     if (!address.trim()) {
       toast.error('Please enter your delivery address');
       return;
     }
     setOrderPlaced(true);
     toast.success('Order placed successfully!');
   };
 
   if (!dietPlan) return null;
 
   if (orderPlaced) {
     return (
       <div className="min-h-screen bg-background flex items-center justify-center p-4">
         <Card className="glass-card border-2 border-primary/20 shadow-energy-lg max-w-md w-full animate-scale-up">
           <CardContent className="p-8 text-center space-y-6">
             <div className="w-24 h-24 bg-success/10 rounded-full mx-auto flex items-center justify-center animate-pulse-glow">
               <Check size={48} className="text-success" />
             </div>
             <h1 className="font-display text-3xl font-bold">Order Confirmed!</h1>
             <p className="text-muted-foreground">
               Your healthy meals are being prepared and will be delivered to your doorstep soon.
             </p>
             <div className="bg-muted/30 rounded-xl p-4 space-y-2">
               <div className="flex items-center justify-between text-sm">
                 <span className="text-muted-foreground">Items</span>
                 <span className="font-medium">{cartItemCount}</span>
               </div>
               <div className="flex items-center justify-between text-sm">
                 <span className="text-muted-foreground">Total Calories</span>
                 <span className="font-medium">{cartCalories} kcal</span>
               </div>
               <div className="flex items-center justify-between">
                 <span className="font-medium">Total</span>
                 <span className="font-bold text-primary text-xl">₹{cartTotal.toFixed(0)}</span>
               </div>
             </div>
             <div className="flex items-center gap-2 text-sm text-muted-foreground">
               <Truck className="text-primary" />
               <span>Estimated delivery: 30-45 minutes</span>
             </div>
             <Button
               onClick={() => {
                 clearCart();
                 setOrderPlaced(false);
                 navigate('/');
               }}
               className="w-full shadow-energy"
             >
               Back to Home
             </Button>
           </CardContent>
         </Card>
       </div>
     );
   }
 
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
         <button
           onClick={() => setShowCart(!showCart)}
           className="relative p-3 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all duration-300"
         >
           <ShoppingCart size={24} />
           {cartItemCount > 0 && (
             <span className="absolute -top-1 -right-1 w-6 h-6 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center animate-scale-up">
               {cartItemCount}
             </span>
           )}
         </button>
       </header>
 
       {/* Progress */}
       <ProgressSteps currentStep={3} steps={['Details', 'BMI Result', 'Diet Plan', 'Order Food']} />
 
       {/* Main Content */}
       <main className="relative z-10 px-4 py-8">
         <div className="max-w-7xl mx-auto">
           <div className="flex flex-col lg:flex-row gap-8">
             {/* Food Menu */}
             <div className="flex-grow">
               {/* Header */}
               <div className="mb-6 animate-fade-up">
                 <h1 className="font-display text-3xl font-bold mb-2">Order Healthy Meals</h1>
                 <p className="text-muted-foreground">
                   Fresh, nutritious meals prepared by our cloud kitchen and delivered to you
                 </p>
                 <div className="flex items-center gap-2 mt-2 text-sm">
                   <Flame className="text-primary" size={16} />
                   <span>Your daily target: <strong>{dietPlan.dailyCalories} kcal</strong></span>
                 </div>
               </div>
 
               {/* Categories */}
               <div className="flex gap-2 overflow-x-auto pb-4 mb-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
                 {categories.map((category) => (
                   <button
                     key={category}
                     onClick={() => setSelectedCategory(category)}
                     className={cn(
                       'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300',
                       selectedCategory === category
                         ? 'bg-primary text-primary-foreground shadow-energy'
                         : 'bg-muted hover:bg-muted/80'
                     )}
                   >
                     {category}
                   </button>
                 ))}
               </div>
 
               {/* Food Grid */}
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                 {filteredItems.map((item, index) => {
                   const inCart = cart.find((c) => c.id === item.id);
                   return (
                     <Card
                       key={item.id}
                       className="glass-card border-2 border-primary/10 hover:border-primary/30 transition-all duration-300 hover-lift overflow-hidden animate-fade-up"
                       style={{ animationDelay: `${index * 50}ms` }}
                     >
                       <CardContent className="p-4">
                         <div className="flex items-start gap-4">
                           <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center text-4xl">
                             {item.image}
                           </div>
                           <div className="flex-grow">
                             <h3 className="font-semibold text-base leading-tight">{item.name}</h3>
                             <div className="flex items-center gap-2 mt-1">
                               <span className="text-xs text-muted-foreground flex items-center gap-1">
                                 <Flame size={12} /> {item.calories} kcal
                               </span>
                             </div>
                             <div className="flex flex-wrap gap-1 mt-2">
                               {item.tags.slice(0, 2).map((tag) => (
                                 <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0">
                                   {tag}
                                 </Badge>
                               ))}
                             </div>
                           </div>
                         </div>
                         <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                           <span className="font-bold text-lg">₹{item.price}</span>
                           {inCart ? (
                             <div className="flex items-center gap-2">
                               <button
                                  onClick={() => handleUpdateQuantity(item.id, inCart.quantity - 1)}
                                  className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                                >
                                  <Minus size={16} />
                                </button>
                                <span className="w-8 text-center font-semibold">{inCart.quantity}</span>
                                <button
                                  onClick={() => handleUpdateQuantity(item.id, inCart.quantity + 1)}
                                  className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleAddToCart(item)}
                               className="shadow-energy"
                             >
                               <Plus size={16} className="mr-1" /> Add
                             </Button>
                           )}
                         </div>
                       </CardContent>
                     </Card>
                   );
                 })}
               </div>
             </div>
 
             {/* Cart Sidebar */}
             <div className={cn(
               'fixed lg:relative inset-y-0 right-0 w-full max-w-md lg:w-96 bg-background lg:bg-transparent z-50 transition-transform duration-300 lg:transform-none',
               showCart ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
             )}>
               <Card className="h-full lg:sticky lg:top-4 glass-card border-2 border-primary/20 shadow-energy-lg overflow-hidden">
                 <div className="p-6 border-b border-border/50 flex items-center justify-between">
                   <h2 className="font-display text-xl font-bold flex items-center gap-2">
                     <ShoppingCart className="text-primary" /> Your Cart
                   </h2>
                   <button
                     onClick={() => setShowCart(false)}
                     className="lg:hidden p-2 rounded-lg hover:bg-muted"
                   >
                     ✕
                   </button>
                 </div>
 
                 <div className="flex-grow overflow-y-auto p-4 max-h-[40vh] lg:max-h-[300px]">
                   {cart.length === 0 ? (
                     <div className="text-center py-8 text-muted-foreground">
                       <ShoppingCart size={48} className="mx-auto mb-4 opacity-30" />
                       <p>Your cart is empty</p>
                       <p className="text-sm">Add some healthy meals!</p>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {cart.map((item) => (
                         <div
                           key={item.id}
                           className="flex items-center gap-3 p-3 rounded-xl bg-muted/30"
                         >
                           <span className="text-2xl">{item.image}</span>
                           <div className="flex-grow">
                             <p className="font-medium text-sm">{item.name}</p>
                             <p className="text-xs text-muted-foreground">
                               {item.calories * item.quantity} kcal
                             </p>
                           </div>
                           <div className="text-right">
                             <p className="font-semibold">₹{(item.price * item.quantity).toFixed(0)}</p>
                             <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                           </div>
                           <button
                             onClick={() => removeFromCart(item.id)}
                             className="p-1 text-destructive hover:bg-destructive/10 rounded"
                           >
                             <Trash2 size={16} />
                           </button>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
 
                  <div className="p-4 border-t border-border/50 space-y-4">
                    {/* Calorie Warning */}
                    {isOverCalories && (
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm animate-fade-up">
                        <Flame size={16} className="text-destructive mt-0.5 shrink-0" />
                        <span className="text-destructive font-medium">
                          Your cart ({cartCalories} kcal) exceeds your daily target of {dailyTarget} kcal by {cartCalories - dailyTarget} kcal!
                        </span>
                      </div>
                    )}
                    {/* Summary */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>₹{cartTotal.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Calories</span>
                        <span className={cn("flex items-center gap-1", isOverCalories && "text-destructive font-semibold")}>
                          <Flame size={14} className={isOverCalories ? "text-destructive" : "text-primary"} />
                          {cartCalories} / {dailyTarget} kcal
                        </span>
                      </div>
                     <div className="flex justify-between text-sm">
                       <span className="text-muted-foreground">Delivery</span>
                       <span className="text-success">Free</span>
                     </div>
                     <div className="flex justify-between font-bold text-lg pt-2 border-t border-border/50">
                       <span>Total</span>
                       <span className="text-primary">₹{cartTotal.toFixed(0)}</span>
                     </div>
                   </div>
 
                   {/* Address */}
                   <div className="space-y-2">
                     <label className="text-sm font-medium flex items-center gap-2">
                       <MapPin size={16} className="text-primary" /> Delivery Address
                     </label>
                     <Input
                       placeholder="Enter your full address"
                       value={address}
                       onChange={(e) => setAddress(e.target.value)}
                       className="bg-background/50"
                     />
                   </div>
 
                   {/* Place Order Button */}
                   <Button
                     onClick={handlePlaceOrder}
                     disabled={cart.length === 0}
                     className="w-full h-12 text-lg font-semibold shadow-energy hover:shadow-energy-lg transition-all duration-300"
                   >
                     <Truck className="mr-2" /> Place Order
                   </Button>
                 </div>
               </Card>
             </div>
           </div>
         </div>
       </main>
 
       {/* Mobile Cart Button */}
       {cartItemCount > 0 && !showCart && (
         <div className="fixed bottom-4 left-4 right-4 lg:hidden z-40">
           <Button
             onClick={() => setShowCart(true)}
             className="w-full h-14 shadow-energy-lg animate-fade-up"
           >
             <ShoppingCart className="mr-2" />
             View Cart ({cartItemCount}) - ₹{cartTotal.toFixed(0)}
           </Button>
         </div>
       )}
     </div>
   );
 };
 
 export default OrderFood;