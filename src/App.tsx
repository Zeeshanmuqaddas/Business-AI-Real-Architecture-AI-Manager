import React, { useState } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { AgentDashboard } from './components/AgentDashboard';
import { BusinessManagerAI, CustomerContext, ProcessingStep } from './services/aiManager';
import { ChatMessage } from './types';

const aiManager = new BusinessManagerAI();

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<ProcessingStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState<CustomerContext>({
    name: 'Alice Smith',
    history: 'Bought 3 T-Shirts on Jan 14th',
    preferences: 'Likes oversized, dark colors',
  });

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString() + '-user',
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setSteps([]); // Clear steps for new message

    try {
      const finalResponse = await aiManager.processMessage(text, context, (step) => {
        setSteps(prev => {
          const exists = prev.findIndex(s => s.id === step.id);
          if (exists >= 0) {
            const next = [...prev];
            next[exists] = step;
            return next;
          }
           return [...prev, step];
        });
      });

      const assistantMsg: ChatMessage = {
        id: Date.now().toString() + '-asst',
        role: 'assistant',
        content: finalResponse,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
       console.error(error);
       setMessages(prev => [...prev, {
         id: Date.now().toString() + '-err',
         role: 'assistant',
         content: "Error processing the request. Please check your API key and connection.",
         timestamp: new Date()
       }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      <div className="w-full md:w-1/3 min-w-[350px] max-w-[450px] h-full z-10">
        <ChatInterface 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading} 
          context={context}
          setContext={setContext}
        />
      </div>
      <div className="hidden md:block flex-1 h-full z-0">
        <AgentDashboard steps={steps} />
      </div>
    </div>
  );
}

