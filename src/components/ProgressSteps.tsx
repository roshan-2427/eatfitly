 import { Check } from 'lucide-react';
 import { cn } from '@/lib/utils';
 
 interface ProgressStepsProps {
   currentStep: number;
   steps: string[];
 }
 
 const ProgressSteps = ({ currentStep, steps }: ProgressStepsProps) => {
   return (
     <div className="flex items-center justify-center gap-2 py-6">
       {steps.map((step, index) => {
         const isCompleted = index < currentStep;
         const isCurrent = index === currentStep;
 
         return (
           <div key={step} className="flex items-center">
             <div className="flex flex-col items-center">
               <div
                 className={cn(
                   'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300',
                   isCompleted && 'bg-primary text-primary-foreground shadow-energy',
                   isCurrent && 'bg-secondary text-secondary-foreground ring-4 ring-primary/30',
                   !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
                 )}
               >
                 {isCompleted ? (
                   <Check size={20} className="animate-scale-up" />
                 ) : (
                   index + 1
                 )}
               </div>
               <span
                 className={cn(
                   'text-xs mt-2 font-medium transition-colors duration-300 hidden sm:block',
                   isCurrent ? 'text-primary' : 'text-muted-foreground'
                 )}
               >
                 {step}
               </span>
             </div>
             {index < steps.length - 1 && (
               <div
                 className={cn(
                   'w-12 sm:w-20 h-1 mx-2 rounded-full transition-all duration-500',
                   isCompleted ? 'bg-primary' : 'bg-muted'
                 )}
               />
             )}
           </div>
         );
       })}
     </div>
   );
 };
 
 export default ProgressSteps;