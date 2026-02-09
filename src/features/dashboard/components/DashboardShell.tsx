'use client';

import { useTaskStore } from '@/store/task-store';
import { InputOverlay } from '@/features/input/components/InputOverlay';
import { ImpactEffortMap } from '@/features/map/components/ImpactEffortMap';
import { FilterBar } from './FilterBar';
import { TaskDetailPanel } from './TaskDetailPanel';
import { PrioritizationComparator } from '@/features/prioritization/components/PrioritizationComparator';
import { TimelineView } from '@/features/timeline/components/TimelineView';
import { AnalyticsView } from '@/features/analytics/components/AnalyticsView';
import { OnboardingFlow } from '@/features/onboarding/components/OnboardingFlow';
import { Plus, Trophy, Camera, Moon, Sun } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { toPng } from 'html-to-image';
import download from 'downloadjs';

import { CalendarView } from '@/features/calendar/components/CalendarView';

// ... (imports)

export default function Dashboard() {
    // ... (state)
    const [viewMode, setViewMode] = useState<'map' | 'timeline' | 'analytics' | 'calendar'>('map');
    const mapRef = useRef<HTMLDivElement>(null);

    // ... (keyboard shortcuts effect - updated for key '4')
    // ...
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (document.activeElement === document.body) {
                if (e.key === '1') setViewMode('map');
                if (e.key === '2') setViewMode('timeline');
                if (e.key === '3') setViewMode('analytics');
                if (e.key === '4') setViewMode('calendar');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);
    // ...

    const { setInputOpen } = useTaskStore();
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [isComparatorOpen, setIsComparatorOpen] = useState(false);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.classList.toggle('dark');
    };

    const handleExport = async () => {
        if (mapRef.current) {
            const dataUrl = await toPng(mapRef.current, { quality: 0.95 });
            download(dataUrl, 'vincix-map.png');
        }
    };

    return (
        <div className={`relative flex-1 w-full h-dvh overflow-hidden bg-background text-foreground flex flex-col transition-colors duration-300 ${theme}`}>
            <InputOverlay />
            <OnboardingFlow />
            <PrioritizationComparator isOpen={isComparatorOpen} onClose={() => setIsComparatorOpen(false)} />

            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-4 z-10 glass border-b-0 border-white/5">
                <div className="flex items-center gap-8">
                    <h1 className="text-xl font-heading font-bold tracking-tight">Vincix</h1>
                    <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
                        <button
                            title="View Map (1)" 
                            onClick={() => setViewMode('map')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'map' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            Map
                        </button>
                        <button 
                            title="View Timeline (2)"
                            onClick={() => setViewMode('timeline')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'timeline' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            Timeline
                        </button>
                        <button 
                            title="View Calendar (4)"
                            onClick={() => setViewMode('calendar')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'calendar' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            Calendar
                        </button>
                        <button 
                            title="View Analytics (3)"
                            onClick={() => setViewMode('analytics')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'analytics' ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            Analytics
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
                         <button 
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
                            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>
                        <button 
                            onClick={handleExport}
                            className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
                            title="Export Map as PNG"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <button 
                        onClick={() => setIsComparatorOpen(true)}
                        className="p-2 rounded-full text-muted-foreground hover:text-yellow-400 hover:bg-white/10 transition-all"
                        title="Start Prioritization Battle"
                    >
                        <Trophy className="w-4 h-4" />
                    </button>

                    <button 
                        onClick={() => setInputOpen(true)}
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium hover:brightness-110 transition-all shadow-lg shadow-primary/20"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Task</span>
                    </button>
                </div>
            </header>

            {/* Main Canvas */}
            <main className="flex-1 overflow-hidden relative flex flex-col">
                {viewMode === 'map' ? (
                    <div ref={mapRef} className="flex-1 w-full h-full relative">
                        <FilterBar />
                        <TaskDetailPanel />
                        <ImpactEffortMap />
                    </div>
                ) : viewMode === 'timeline' ? (
                    <TimelineView />
                ) : viewMode === 'calendar' ? (
                    <div className="flex-1 w-full h-full relative">
                        <TaskDetailPanel />
                        <CalendarView />
                    </div>
                ) : (
                    <AnalyticsView />
                )}
            </main>
        </div>
    );
}
