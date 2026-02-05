 import { Utensils } from 'lucide-react';
 
 interface LogoProps {
   size?: 'sm' | 'md' | 'lg';
   showText?: boolean;
 }
 
 const Logo = ({ size = 'md', showText = true }: LogoProps) => {
   const sizes = {
     sm: { icon: 20, text: 'text-lg' },
     md: { icon: 28, text: 'text-2xl' },
     lg: { icon: 40, text: 'text-4xl' },
   };
 
   return (
     <div className="flex items-center gap-2">
       <div className="relative">
         <div className="absolute inset-0 bg-primary rounded-lg blur-lg opacity-50 animate-pulse-glow" />
         <div className="relative bg-secondary p-2 rounded-lg shadow-energy">
           <Utensils size={sizes[size].icon} className="text-primary" />
         </div>
       </div>
       {showText && (
         <span className={`font-display font-bold ${sizes[size].text} tracking-tight`}>
           <span className="text-foreground">EAT</span>
           <span className="text-primary">FITLY</span>
         </span>
       )}
     </div>
   );
 };
 
 export default Logo;