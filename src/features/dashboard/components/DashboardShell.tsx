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

export default function Dashboard() {
    const { setInputOpen } = useTaskStore();
    const [isComparatorOpen, setComparatorOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'map' | 'timeline' | 'analytics'>('map');

    const mapRef = useRef<HTMLDivElement>(null);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Command/Ctrl + K: Open Input
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setInputOpen(true);
            }
            // Command/Ctrl + B: Battle/Focus Mode
            if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
                e.preventDefault();
                setComparatorOpen(true);
            }
            // View Modes: 1, 2, 3
            // Only if not typing in input (simple check: activeElement is body or button)
            if (document.activeElement === document.body) {
                if (e.key === '1') setViewMode('map');
                if (e.key === '2') setViewMode('timeline');
                if (e.key === '3') setViewMode('analytics');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [setInputOpen, setViewMode, setComparatorOpen]);

    const handleExport = async () => {
        if (!mapRef.current) return;
        try {
            const dataUrl = await toPng(mapRef.current, { cacheBust: true, backgroundColor: '#0a0a0b' });
            download(dataUrl, 'vincix-map.png');
        } catch (err) {
            console.error('Export failed', err);
        }
    };

    const [theme, setTheme] = useState<'dark' | 'light'>('dark');

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.classList.toggle('dark');
    };

    return (
        <div className="relative h-screen w-screen overflow-hidden bg-background text-foreground flex flex-col transition-colors duration-300">
            <InputOverlay />
            <OnboardingFlow />
            <PrioritizationComparator isOpen={isComparatorOpen} onClose={() => setComparatorOpen(false)} />

            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-4 z-10 glass border-b-0 border-white/5">
                <div className="flex items-center gap-8">
                    <h1 className="text-xl font-heading font-bold tracking-tight">Vincix</h1>
                    <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
                        <button
                            title="View Map (1)" 
                            onClick={() => setViewMode('map')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'map' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Map
                        </button>
                        <button 
                            title="View Timeline (2)"
                            onClick={() => setViewMode('timeline')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'timeline' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Timeline
                        </button>
                        <button 
                            title="View Analytics (3)"
                            onClick={() => setViewMode('analytics')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${viewMode === 'analytics' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                        >
                            Analytics
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                     {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                        className="flex items-center justify-center h-9 w-9 rounded-full bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors border border-white/10"
                    >
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>

                    {/* Export Button */}
                    <button
                        onClick={handleExport}
                        title="Export Map"
                        className="flex items-center justify-center h-9 w-9 rounded-full bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors border border-white/10"
                    >
                        <Camera className="h-4 w-4" />
                    </button>

                    <button
                        onClick={() => setComparatorOpen(true)}
                        className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10 border border-white/10"
                    >
                        <Trophy className="h-4 w-4" />
                        Focus
                    </button>
                    <button
                        onClick={() => setInputOpen(true)}
                        className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium transition-colors hover:bg-primary/90 text-white"
                    >
                        <Plus className="h-4 w-4" />
                        Add Task
                    </button>
                </div>
            </header>

            {/* Main Canvas */}
            <main className="flex-1 p-4 overflow-hidden relative flex flex-col">
                {viewMode === 'map' ? (
                    <div ref={mapRef} className="flex-1 w-full h-full relative">
                        <FilterBar />
                        <TaskDetailPanel />
                        <ImpactEffortMap />
                    </div>
                ) : viewMode === 'timeline' ? (
                    <TimelineView />
                ) : (
                    <AnalyticsView />
                )}
            </main>
        </div>
    );
}
