import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Network, Boxes, Key } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import JuiceCube from './components/JuiceCube';
import KnowledgeVault from './components/KnowledgeVault';
import AgentMarketplace from './components/AgentMarketplace';
import WorkspaceHub from './components/WorkspaceHub';
import HustleHackExplorer from './components/HustleHackExplorer';
import DynamicBackground from './components/DynamicBackground';

export default function App() {
  const [activeFace, setActiveFace] = useState('Front');

  const renderContent = () => {
    switch (activeFace) {
      case 'Back': // Knowledge Vault
        return <KnowledgeVault />;
      case 'Front': // Hustle Hack
        return <HustleHackExplorer />;
      case 'Left': // Agents
        return <AgentMarketplace />;
      case 'Right': // Workflows
        return (
          <div className="flex flex-col h-full w-full max-w-2xl mx-auto">
            <h2 className="text-lg font-bold tracking-tight text-bento-text mb-1">Workflow Automation</h2>
             <p className="text-bento-muted text-[11px] mb-6 font-mono tracking-wide">AUTOMATE YOUR ECOSYSTEM</p>
            <div className="bento-inner p-6 flex flex-col items-center justify-center text-center h-full max-h-[300px] border-bento-green/20">
              <Network className="w-12 h-12 text-bento-green mb-4 opacity-70" />
              <p className="text-[10px] text-bento-muted font-mono uppercase">Nodes Online</p>
            </div>
          </div>
        );
      case 'Top': // MCP
        return (
          <div className="flex flex-col h-full w-full max-w-2xl mx-auto">
             <h2 className="text-lg font-bold tracking-tight text-bento-text mb-1">MCP Hub</h2>
             <p className="text-bento-muted text-[11px] mb-6 font-mono tracking-wide">MODEL CONTEXT PROTOCOL MODULES</p>
            <div className="bento-inner p-6 flex flex-col items-center justify-center text-center h-full max-h-[300px]">
              <Boxes className="w-12 h-12 text-bento-text mb-4 opacity-70" />
              <p className="text-[10px] text-bento-muted font-mono uppercase">Connect Capabilities</p>
            </div>
          </div>
        );
      case 'Bottom': // Sovereign Vault
        return <WorkspaceHub />;
      default:
        return null;
    }
  };

  const faceNames: Record<string, string> = {
    'Front': 'Hustle Hack',
    'Back': 'Knowledge Vault',
    'Left': 'Agent Market',
    'Right': 'Workflows',
    'Top': 'MCP Hub',
    'Bottom': 'Sovereign Vault'
  };

  return (
    <div className="relative flex flex-col min-h-screen lg:h-screen w-full bg-bento-bg text-bento-text p-4 lg:p-6 font-sans overflow-x-hidden lg:overflow-hidden z-0">
      <DynamicBackground />
      {/* Header */}
      <header className="relative z-10 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6 border-b border-bento-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            JUICED_UP.OS
            <span className="text-bento-blue font-mono text-[10px] ml-3 px-2 py-1 bg-bento-inner border border-bento-border rounded align-middle">v2.4.0-STABLE</span>
          </h1>
          <p className="text-bento-muted text-[10px] mt-1.5 uppercase tracking-widest">AI-Native Productivity Operating System</p>
        </div>
        <div className="flex gap-6 sm:text-right text-[10px]">
          <div>
            <p className="text-bento-muted uppercase tracking-wider mb-1">System Status</p>
            <p className="text-bento-green font-bold flex items-center sm:justify-end gap-1.5">
              <span className="w-1.5 h-1.5 bg-bento-green rounded-full shadow-[0_0_8px_#238636]"></span> ACTIVE / OPTIMIZED
            </p>
          </div>
          <div>
            <p className="text-bento-muted uppercase tracking-wider mb-1">Ecosystem Core</p>
            <p className="text-white font-bold font-mono">OMEGA_STATE</p>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="relative z-10 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-6 gap-4 flex-grow h-auto lg:h-[calc(100vh-140px)]">
        
        {/* Left Nav Panel */}
        <div className="col-span-1 lg:col-span-4 lg:row-span-6 bento-panel p-5 flex flex-col relative overflow-hidden">
          <h3 className="text-[11px] font-bold text-bento-muted uppercase mb-4 flex items-center gap-2 tracking-wider">
            <span className="w-2 h-2 bg-bento-blue rounded-full"></span> 01. Ecosystem Navigator
          </h3>
          
          <div className="flex-grow flex flex-col items-center justify-center lg:-mt-4">
            <div className="h-[220px] w-full flex items-center justify-center mb-8">
              <JuiceCube activeFace={activeFace} onFaceSelect={setActiveFace} />
            </div>

            <div className="grid grid-cols-2 gap-2.5 w-full">
              {Object.keys(faceNames).map((face) => {
                const isSelected = activeFace === face;
                return (
                  <button
                    key={face}
                    onClick={() => setActiveFace(face)}
                    className={`text-[9px] sm:text-[10px] px-3 py-2.5 rounded-lg border font-mono tracking-wide transition-all uppercase flex justify-between items-center ${
                      isSelected 
                      ? 'border-bento-blue bg-bento-blue/10 text-bento-blue' 
                      : 'border-bento-border bg-bento-inner text-bento-muted hover:border-bento-muted hover:text-bento-text'
                    }`}
                  >
                    {faceNames[face]}
                    {isSelected && <span className="w-1.5 h-1.5 bg-bento-blue rounded-full"></span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Dynamic Panel */}
        <div className="col-span-1 lg:col-span-8 lg:row-span-6 bento-panel p-5 relative flex flex-col h-[600px] lg:h-auto overflow-hidden">
          <h3 className="text-[11px] font-bold text-bento-muted uppercase mb-4 flex flex-wrap items-center justify-between gap-4 tracking-wider z-10 bg-bento-panel pb-3 border-b border-bento-border/50 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-bento-purple rounded-full"></span> 02. Active Module: {faceNames[activeFace]}
            </div>
            <div className="font-mono text-[9px] text-bento-muted/60 border border-bento-border px-2 py-1 rounded">
              PROCESS_ID: {activeFace.toUpperCase()}
            </div>
          </h3>
          
          <div className="flex-grow overflow-y-auto relative pr-2 custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFace}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 pb-4"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        
      </main>
      
      {/* Footer */}
      <footer className="relative z-10 mt-4 flex flex-col sm:flex-row sm:justify-between items-center text-[10px] text-bento-muted border-t border-bento-border pt-4 gap-2">
        <div className="flex gap-4 uppercase font-bold tracking-widest">
          <span>Process: <span className="text-bento-text font-mono">IDLE</span></span>
          <span className="text-bento-border">|</span>
          <span>Buffer: <span className="text-bento-text font-mono">CLEAR</span></span>
        </div>
        <div className="font-mono">
          SYSTEM_LOC: ./juiced_up/core // v2.4.0
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
