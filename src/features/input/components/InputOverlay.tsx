import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '@/store/task-store';
import { parseChaoticInput } from '../logic/parser';
import { cn } from '@/lib/utils';
import { Sparkles, ArrowRight } from 'lucide-react';

export function InputOverlay() {
    const { isInputOpen, setInputOpen, addTask } = useTaskStore();
    const [input, setInput] = useState('');

    const handleSubmit = () => {
        if (!input.trim()) return;
        const newTasks = parseChaoticInput(input);
        newTasks.forEach(addTask);
        setInput('');
        setInputOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            handleSubmit();
        }
    };

    return (
        <AnimatePresence>
            {isInputOpen && (
                <motion.div
                    initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                    animate={{ opacity: 1, backdropFilter: 'blur(10px)' }}
                    exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                >
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#121214] shadow-2xl ring-1 ring-white/5"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-white/5 bg-white/5 px-6 py-4">
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-primary" />
                                <h2 className="text-lg font-heading font-semibold text-white">
                                    Chaotic Input
                                </h2>
                            </div>
                            <button
                                onClick={() => setInputOpen(false)}
                                className="text-sm text-zinc-500 hover:text-white"
                            >
                                Esc to close
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6">
                            <p className="mb-4 text-sm text-zinc-400">
                                Dump your tasks here. Copy-paste lists, dictate thoughts, or just type.
                                We'll parse Impact & Effort automatically.
                            </p>
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Buy milk&#10;Rewrite backend migration (Critical)&#10;Email Sarah about the design..."
                                className="min-h-[200px] w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                autoFocus
                            />
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-white/5 bg-white/5 px-6 py-4">
                            <span className="text-xs text-zinc-500">
                                Tip: <kbd className="rounded bg-white/10 px-1 text-white">Cmd+Enter</kbd> to process
                            </span>
                            <button
                                onClick={handleSubmit}
                                disabled={!input.trim()}
                                className={cn(
                                    "group flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-all hover:bg-primary/90 disabled:opacity-50",
                                    !input.trim() && "cursor-not-allowed opacity-50"
                                )}
                            >
                                Process Tasks
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
