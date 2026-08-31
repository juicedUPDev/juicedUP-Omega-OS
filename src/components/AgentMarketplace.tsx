import { useState } from 'react';
import { Cpu } from 'lucide-react';

type AgentStatus = 'Dormant' | 'Standby' | 'Active';

const agentsList = [
  "Omega Agent",
  "Alpha Agent",
  "Research Agent",
  "Workflow Agent",
  "Vault Agent"
];

export default function AgentMarketplace() {
  const [statuses, setStatuses] = useState<Record<string, AgentStatus>>(
    agentsList.reduce((acc, agent) => ({ ...acc, [agent]: 'Dormant' }), {})
  );

  const toggleStatus = (agent: string) => {
    setStatuses(prev => {
      const current = prev[agent];
      let next: AgentStatus = 'Dormant';
      if (current === 'Dormant') next = 'Standby';
      else if (current === 'Standby') next = 'Active';
      return { ...prev, [agent]: next };
    });
  };

  const getStatusColor = (status: AgentStatus) => {
    switch (status) {
      case 'Dormant': return 'text-bento-muted border-bento-border bg-bento-inner hover:border-bento-muted';
      case 'Standby': return 'text-bento-yellow border-bento-yellow/30 bg-bento-yellow/5 hover:border-bento-yellow/60';
      case 'Active': return 'text-bento-green border-bento-green/30 bg-bento-green/5 hover:border-bento-green/60';
    }
  };

  const getStatusDot = (status: AgentStatus) => {
    switch (status) {
      case 'Dormant': return 'bg-bento-muted';
      case 'Standby': return 'bg-bento-yellow shadow-[0_0_8px_#D29922]';
      case 'Active': return 'bg-bento-green shadow-[0_0_8px_#238636]';
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto">
      <h2 className="text-lg font-bold tracking-tight text-bento-text mb-1">Agent Marketplace</h2>
      <p className="text-bento-muted text-[11px] mb-6 font-mono tracking-wide uppercase">Deploy & Manage System Agents</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 custom-scrollbar">
        {agentsList.map(agent => {
          const status = statuses[agent];
          return (
            <div key={agent} className="bento-inner p-4 flex flex-col gap-3 border-bento-border hover:border-bento-purple/40 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-bento-purple opacity-80" />
                  <span className="text-[12px] font-bold text-bento-text tracking-wide">{agent}</span>
                </div>
              </div>
              
              <div className="mt-2 text-[10px] text-bento-muted font-mono">
                <div className="flex justify-between border-b border-bento-border/50 pb-1.5 mb-1.5">
                  <span>MEMORY ALLOC</span>
                  <span className={status === 'Active' ? 'text-bento-text' : ''}>
                    {status === 'Active' ? '2.4 GB' : status === 'Standby' ? '256 MB' : '0 MB'}
                  </span>
                </div>
                <div className="flex justify-between pb-1.5 mb-2">
                  <span>CPU LOAD</span>
                  <span className={status === 'Active' ? 'text-bento-text' : ''}>
                    {status === 'Active' ? '18%' : '0%'}
                  </span>
                </div>
              </div>

              <div className="mt-auto pt-2 flex justify-between items-center border-t border-bento-border/50">
                <span className="text-[9px] text-bento-muted font-mono uppercase tracking-widest">Status Toggle</span>
                <button
                  onClick={() => toggleStatus(agent)}
                  className={`text-[9px] font-mono px-2 py-1 flex items-center gap-1.5 rounded border transition-all cursor-pointer ${getStatusColor(status)}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${getStatusDot(status)}`}></span>
                  {status.toUpperCase()}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
