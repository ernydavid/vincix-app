import { BatteryCharging, BatteryPlus, Calendar, Layers, Zap } from 'lucide-react';
import { useTaskStore } from '@/store/task-store';
import { cn } from '@/lib/utils';

interface FilterButtonProps {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    onClick: () => void;
    className?: string;
}

export function FilterBar() {
  const filters = useTaskStore((state) => state.filters);
  const setFilter = useTaskStore((state) => state.setFilter);
  const energyMode = useTaskStore((state) => state.energyMode);
  const toggleEnergyMode = useTaskStore((state) => state.toggleEnergyMode);

  const toggleFilter = (key: string, value: string) => {
      const current = filters[key];
      if (current === value) {
          setFilter(key, undefined);
      } else {
          setFilter(key, value);
      }
  };

  return (
    <div className="absolute left-6 top-6 flex flex-col gap-4 z-10 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex flex-col gap-2">
           <FilterButton 
                icon={<BatteryCharging className="h-4 w-4"/>} 
                label={"Energy Mode"} 
                active={energyMode}
                onClick={toggleEnergyMode}
                className={energyMode ? "bg-primary/20 border-2 border-yellow-500 text-yellow-500" : ""}
           />
           <FilterButton 
                icon={<Calendar className="h-4 w-4"/>} 
                label="Today" 
                active={filters.date === 'today'}
                onClick={() => toggleFilter('date', 'today')}
           />
           <FilterButton 
                icon={<Layers className="h-4 w-4"/>} 
                label="Project" 
                active={filters.groupBy === 'project'}
                onClick={() => toggleFilter('groupBy', 'project')}
           />
        </div>
      </div>
    </div>
  );
}

function FilterButton({ icon, label, className, active = false, onClick }: FilterButtonProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
      "flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm font-medium text-muted-foreground backdrop-blur-md transition-all hover:bg-white/10 hover:text-foreground",
      active && "bg-primary text-primary-foreground border-primary",
      className
    )}>
      {icon}
      <span>{label}</span>
    </button>
  )
}
