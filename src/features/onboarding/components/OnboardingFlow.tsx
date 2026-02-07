import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '@/store/task-store';
import { ChevronRight, Check } from 'lucide-react';

export function OnboardingFlow() {
  // In a real app, check localStorage here. 
  // For demo, we might force it or check store.
  // Let's assume we want to show it on first load if no tasks exist.
  const { tasks } = useTaskStore();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
     // Show onboarding if no tasks and first visit (mocked by session state for now)
     // Or just check if tasks are empty?
     // Let's force show it if tasks are empty for the "Experience"
     if (tasks.length === 0) {
         setIsOpen(true);
     }
  }, [tasks.length]); // Show on mount if empty

  const handleNext = () => {
      if (step < steps.length - 1) {
          setStep(step + 1);
      } else {
          setIsOpen(false);
      }
  };

  const steps = [
      {
          title: "Welcome to Vincix",
          description: "Transform your chaotic task lists into a visual command center.",
          image: "✨"
      },
      {
          title: "Impact vs. Effort",
          description: "Don't just list tasks. Visualize them. High Impact, Low Effort tasks are your Quick Wins.",
          image: "🚀"
      },
      {
          title: "Chaos to Order",
          description: "Paste your raw thoughts. Our AI (simulated) organizes them instantly.",
          image: "🧠"
      }
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-xl"
      >
        <div className="w-full max-w-lg p-8">
            <motion.div
                key={step}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="text-center"
            >
                <div className="text-6xl mb-8 animate-bounce">{steps[step].image}</div>
                <h2 className="text-4xl font-heading font-bold text-white mb-4">{steps[step].title}</h2>
                <p className="text-xl text-zinc-400 mb-12 leading-relaxed">{steps[step].description}</p>
            </motion.div>

            <div className="flex flex-col items-center gap-6">
                <div className="flex gap-2">
                    {steps.map((_, i) => (
                        <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`} />
                    ))}
                </div>

                <button 
                    onClick={handleNext}
                    className="group relative px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-transform flex items-center gap-2"
                >
                    {step === steps.length - 1 ? 'Get Started' : 'Next'}
                    {step === steps.length - 1 ? <Check className="h-5 w-5" /> : <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
                </button>
            </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
