 import React, { createContext, useContext, useState, ReactNode } from 'react';
 import { UserDetails, BMIResult } from '@/lib/bmiUtils';
 
 export type WeightGoal = 'gain' | 'loss';
 
 interface DietPlan {
   dailyCalories: number;
   protein: number;
   carbs: number;
   fats: number;
   meals: MealPlan[];
 }
 
 interface MealPlan {
   name: string;
   time: string;
   calories: number;
   foods: string[];
 }
 
 interface CartItem {
   id: string;
   name: string;
   price: number;
   quantity: number;
   image: string;
   calories: number;
 }
 
 interface UserContextType {
   userDetails: UserDetails | null;
   setUserDetails: (details: UserDetails) => void;
   bmiResult: BMIResult | null;
   setBmiResult: (result: BMIResult) => void;
  weightGoal: WeightGoal | null;
  setWeightGoal: (goal: WeightGoal) => void;
  targetWeight: number | null;
  setTargetWeight: (weight: number) => void;
  dietPlan: DietPlan | null;
  setDietPlan: (plan: DietPlan) => void;
   cart: CartItem[];
   addToCart: (item: Omit<CartItem, 'quantity'>) => void;
   removeFromCart: (id: string) => void;
   updateQuantity: (id: string, quantity: number) => void;
   clearCart: () => void;
   isLoggedIn: boolean;
   setIsLoggedIn: (value: boolean) => void;
 }
 
 const UserContext = createContext<UserContextType | undefined>(undefined);
 
 export const UserProvider = ({ children }: { children: ReactNode }) => {
   const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
   const [bmiResult, setBmiResult] = useState<BMIResult | null>(null);
  const [weightGoal, setWeightGoal] = useState<WeightGoal | null>(null);
  const [targetWeight, setTargetWeight] = useState<number | null>(null);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
   const [cart, setCart] = useState<CartItem[]>([]);
   const [isLoggedIn, setIsLoggedIn] = useState(false);
 
   const addToCart = (item: Omit<CartItem, 'quantity'>) => {
     setCart((prev) => {
       const existing = prev.find((i) => i.id === item.id);
       if (existing) {
         return prev.map((i) =>
           i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
         );
       }
       return [...prev, { ...item, quantity: 1 }];
     });
   };
 
   const removeFromCart = (id: string) => {
     setCart((prev) => prev.filter((item) => item.id !== id));
   };
 
   const updateQuantity = (id: string, quantity: number) => {
     if (quantity <= 0) {
       removeFromCart(id);
       return;
     }
     setCart((prev) =>
       prev.map((item) => (item.id === id ? { ...item, quantity } : item))
     );
   };
 
   const clearCart = () => setCart([]);
 
   return (
     <UserContext.Provider
       value={{
         userDetails,
         setUserDetails,
         bmiResult,
         setBmiResult,
        weightGoal,
          setWeightGoal,
          targetWeight,
          setTargetWeight,
          dietPlan,
          setDietPlan,
         cart,
         addToCart,
         removeFromCart,
         updateQuantity,
         clearCart,
         isLoggedIn,
         setIsLoggedIn,
       }}
     >
       {children}
     </UserContext.Provider>
   );
 };
 
 export const useUser = () => {
   const context = useContext(UserContext);
   if (!context) {
     throw new Error('useUser must be used within a UserProvider');
   }
   return context;
 };