 // BMI Calculation Utilities
 
 export interface UserDetails {
   name: string;
   age: number;
   gender: 'male' | 'female';
   weight: number; // in kg
   height: number; // in cm
   activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
 }
 
 export interface BMIResult {
   bmi: number;
   category: 'underweight' | 'normal' | 'overweight' | 'obese';
   healthyWeightRange: { min: number; max: number };
   calorieNeeds: number;
 }
 
 export const calculateBMI = (weight: number, heightCm: number): number => {
   const heightM = heightCm / 100;
   return Number((weight / (heightM * heightM)).toFixed(1));
 };
 
 export const getBMICategory = (bmi: number): BMIResult['category'] => {
   if (bmi < 18.5) return 'underweight';
   if (bmi < 25) return 'normal';
   if (bmi < 30) return 'overweight';
   return 'obese';
 };
 
 export const getHealthyWeightRange = (heightCm: number): { min: number; max: number } => {
   const heightM = heightCm / 100;
   return {
     min: Math.round(18.5 * heightM * heightM),
     max: Math.round(24.9 * heightM * heightM),
   };
 };
 
 export const calculateCalorieNeeds = (
   details: UserDetails,
   goal: 'gain' | 'loss' | 'maintain'
 ): number => {
   // Harris-Benedict equation
   let bmr: number;
   if (details.gender === 'male') {
     bmr = 88.362 + 13.397 * details.weight + 4.799 * details.height - 5.677 * details.age;
   } else {
     bmr = 447.593 + 9.247 * details.weight + 3.098 * details.height - 4.33 * details.age;
   }
 
   // Activity multiplier
   const activityMultipliers = {
     sedentary: 1.2,
     light: 1.375,
     moderate: 1.55,
     active: 1.725,
     very_active: 1.9,
   };
 
   const tdee = bmr * activityMultipliers[details.activityLevel];
 
   // Adjust for goal
   if (goal === 'gain') return Math.round(tdee + 500);
   if (goal === 'loss') return Math.round(tdee - 500);
   return Math.round(tdee);
 };
 
 export const calculateBMIResult = (details: UserDetails): BMIResult => {
   const bmi = calculateBMI(details.weight, details.height);
   return {
     bmi,
     category: getBMICategory(bmi),
     healthyWeightRange: getHealthyWeightRange(details.height),
     calorieNeeds: calculateCalorieNeeds(details, 'maintain'),
   };
 };