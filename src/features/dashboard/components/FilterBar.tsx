import { useTaskStore } from '@/store/task-store';
import { cn } from '@/lib/utils';
import { Filter, Battery, Calendar, Layers } from 'lucide-react';

export function FilterBar() {
  const filters = useTaskStore((state) => state.filters);
  const setFilter = useTaskStore((state) => state.setFilter);

  // Mock filters for now
  const activeFilters = ['All Time'];

  return (
    <div className="absolute left-6 top-6 flex flex-col gap-4 z-10 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex flex-col gap-2">
           <FilterButton icon={<Battery className="h-4 w-4"/>} label="Energy" />
           <FilterButton icon={<Calendar className="h-4 w-4"/>} label="Today" />
           <FilterButton icon={<Layers className="h-4 w-4"/>} label="Project" />
        </div>
      </div>
    </div>
  );
}

function FilterButton({ icon, label, active = false }: { icon: any, label: string, active?: boolean }) {
  return (
    <button className={cn(
      "flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-sm font-medium text-zinc-400 backdrop-blur-md transition-all hover:bg-white/10 hover:text-white",
      active && "bg-primary text-white border-primary"
    )}>
      {icon}
      <span>{label}</span>
    </button>
  )
}
