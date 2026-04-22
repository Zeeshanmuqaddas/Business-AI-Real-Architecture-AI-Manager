import React, { useRef, useEffect } from 'react';
import { ProcessingStep } from '../services/aiManager';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { BrainCircuit, Database, FileOutput, CheckCircle, Package, Search, MessagesSquare, PiggyBank, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AgentDashboardProps {
  steps: ProcessingStep[];
}

export function AgentDashboard({ steps }: AgentDashboardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [steps]);

  const getIcon = (type: string, agent?: string) => {
    if (type === 'manager') return <BrainCircuit className="w-5 h-5" />;
    if (type === 'memory') return <Database className="w-5 h-5" />;
    if (type === 'polish') return <MessagesSquare className="w-5 h-5" />;
    
    if (type === 'agent') {
      if (agent === 'sales') return <Briefcase className="w-5 h-5" />;
      if (agent === 'operations') return <Package className="w-5 h-5" />;
      if (agent === 'finance') return <PiggyBank className="w-5 h-5" />;
      if (agent === 'marketing') return <Search className="w-5 h-5" />;
    }
    return <CheckCircle className="w-5 h-5" />;
  };

  const getTitle = (step: ProcessingStep) => {
    if (step.type === 'manager') return 'Manager AI (Router)';
    if (step.type === 'memory') return 'Memory System';
    if (step.type === 'polish') return 'WhatsApp Polish';
    if (step.type === 'agent') return `${(step.agent || 'Agent').toUpperCase()} AGENT`;
    return 'System';
  };

  const getColor = (type: string) => {
    if (type === 'manager') return 'bg-purple-100 text-purple-700 border-purple-200';
    if (type === 'memory') return 'bg-blue-100 text-blue-700 border-blue-200';
    if (type === 'polish') return 'bg-green-100 text-green-700 border-green-200';
    if (type === 'agent') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 text-slate-300 font-mono text-sm shadow-inner relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-5 pointer-events-none mix-blend-overlay"></div>
      
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-10 flex items-center gap-3">
         <div className="p-2 bg-indigo-500/20 rounded-md">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
         </div>
         <div>
           <h2 className="font-bold text-slate-100 tracking-wider text-base">SYSTEM LOGS</h2>
           <p className="text-xs text-slate-500">Autonomous Business Manager AI</p>
         </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
        {steps.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40">
            <Database className="w-12 h-12 mb-4" />
            <p>Awaiting customer interaction...</p>
          </div>
        ) : (
          <AnimatePresence>
            {steps.map((step) => (
              <motion.div
                key={step.id + step.status}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                layout
                className={cn(
                  "rounded-lg border p-4 shadow-sm relative overflow-hidden group transition-colors",
                  getColor(step.type),
                  step.status === 'pending' ? 'animate-pulse opacity-80' : 'bg-opacity-90',
                  step.type === 'agent' ? 'bg-amber-50/10' : ''
                )}
              >
                {step.status === 'pending' && (
                  <div className="absolute top-0 right-0 p-2">
                    <div className="w-2 h-2 rounded-full bg-current animate-ping"></div>
                  </div>
                )}
                
                <div className="flex items-center gap-2 mb-2 font-bold tracking-tight">
                  {getIcon(step.type, step.agent)}
                  <span className="uppercase">{getTitle(step)}</span>
                  <span className="ml-auto font-normal text-xs opacity-60">
                    {format(step.timestamp, 'HH:mm:ss.SSS')}
                  </span>
                </div>
                
                <div className="bg-black/5 rounded p-3 text-[13px] whitespace-pre-wrap border border-black/10 text-slate-800 overflow-x-auto">
                  {step.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
