import { useMemo, useState } from 'react';
import { Search, Filter, Layers, ShieldAlert, Route } from 'lucide-react';
import { hustleCards, Card } from '../data/cards';
import { routeCards } from '../lib/cardRouter';

export default function HustleHackExplorer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRarity, setSelectedRarity] = useState<string>('All');
  
  // Extract unique categories and rarities for filters
  const categories = ['All', ...Array.from(new Set(hustleCards.map(c => c.category)))].sort();
  const rarities = ['All', ...Array.from(new Set(hustleCards.map(c => c.rarity)))].sort();

  // Category/rarity narrow the corpus; the inference router ranks within it.
  const corpus = useMemo(() => hustleCards.filter(card =>
    (selectedCategory === 'All' || card.category === selectedCategory) &&
    (selectedRarity === 'All' || card.rarity === selectedRarity)
  ), [selectedCategory, selectedRarity]);

  const searching = searchTerm.trim().length > 0;
  const routed = useMemo(
    () => (searching ? routeCards(searchTerm, corpus, corpus.length) : null),
    [searching, searchTerm, corpus],
  );
  const scoreById = useMemo(
    () => new Map((routed?.candidates ?? []).map(c => [c.card.id, c.score])),
    [routed],
  );
  const filteredCards = routed
    ? routed.candidates.map(c => c.card)
    : corpus;

  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'Base': return 'text-bento-blue border-bento-blue';
      case 'Rare': return 'text-bento-purple border-bento-purple';
      case 'Secret Juice Edition': return 'text-bento-yellow border-bento-yellow';
      default: return 'text-bento-text border-bento-text';
    }
  };

  const getRarityBg = (rarity: string) => {
    switch(rarity) {
      case 'Base': return 'bg-bento-blue/10';
      case 'Rare': return 'bg-bento-purple/10';
      case 'Secret Juice Edition': return 'bg-bento-yellow/10';
      default: return 'bg-bento-inner';
    }
  };

  const getStatusIndicator = (status: string) => {
    switch(status) {
      case 'Mastered': return 'bg-bento-green shadow-[0_0_8px_rgba(35,134,54,0.8)]';
      case 'In Progress': return 'bg-bento-yellow shadow-[0_0_8px_rgba(210,153,34,0.8)]';
      case 'Implemented': return 'bg-bento-blue shadow-[0_0_8px_rgba(59,130,246,0.8)]';
      default: return 'bg-bento-muted/30';
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto pb-6">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-bento-text mb-1">Hustle Hack Explorer</h2>
          <p className="text-bento-muted text-[11px] font-mono tracking-wide">138-CARD SYSTEM // MAP SKILL TREES // DISCOVER SYNERGIES</p>
        </div>
        <div className="text-[10px] text-bento-muted font-mono bg-bento-inner px-2 py-1 border border-bento-border rounded">
          {filteredCards.length} / {hustleCards.length} ONLINE
        </div>
      </div>

      {/* Filters */}
      <div className="bento-inner p-3 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-bento-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Router search: 'storage unit flip', HH001..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bento-panel border border-bento-border rounded text-[11px] pl-9 pr-3 py-2 text-bento-text placeholder:text-bento-muted/50 focus:outline-none focus:border-bento-blue transition-colors font-mono"
          />
        </div>
        
        <div className="flex gap-3">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-bento-panel border border-bento-border rounded text-[10px] px-2 py-2 text-bento-text focus:outline-none focus:border-bento-blue transition-colors font-mono uppercase w-[120px]"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          
          <select 
            value={selectedRarity}
            onChange={(e) => setSelectedRarity(e.target.value)}
            className="bg-bento-panel border border-bento-border rounded text-[10px] px-2 py-2 text-bento-text focus:outline-none focus:border-bento-blue transition-colors font-mono uppercase w-[100px]"
          >
            {rarities.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {/* Router verdict: safety HOLD / clarify top-3 */}
      {routed?.hold && (
        <div className="bento-inner p-3 mb-4 border-bento-yellow/50 flex items-start gap-2" role="alert">
          <ShieldAlert className="w-4 h-4 text-bento-yellow shrink-0 mt-0.5" />
          <p className="text-[11px] font-mono text-bento-text">
            SAFETY_GATE HOLD // {routed.guard} — search only, nothing sent,
            bought, deployed, or shared. Rephrase as a technique search.
          </p>
        </div>
      )}
      {routed && !routed.hold && routed.clarify && routed.clarifyCandidates.length > 0 && (
        <div className="bento-inner p-3 mb-4 flex flex-col gap-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-bento-muted flex items-center gap-1.5">
            <Route className="w-3.5 h-3.5 text-bento-blue" />
            Router clarify — closest matches, tap to narrow:
          </p>
          <div className="flex flex-wrap gap-2">
            {routed.clarifyCandidates.map(c => (
              <button
                key={c.card.id}
                onClick={() => setSearchTerm(c.card.id)}
                className="text-[10px] font-mono px-2 py-1 rounded border border-bento-blue/50 text-bento-blue hover:bg-bento-blue/10 transition-colors"
              >
                {c.card.id} {c.card.name} · {c.score.toFixed(2)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Card Grid */}
      <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
          {filteredCards.map((card) => (
            <div 
              key={card.id} 
              className={`bento-inner p-3 flex flex-col justify-between aspect-[3/4] hover:border-bento-border transition-colors cursor-pointer group relative overflow-hidden ${getRarityBg(card.rarity)}`}
            >
              <div className="flex justify-between items-start w-full z-10 mb-2">
                <div className="flex flex-col">
                  <span className="text-[10px] text-bento-text font-mono font-bold">{card.id}</span>
                  <span className={`text-[8px] uppercase tracking-widest font-bold ${getRarityColor(card.rarity).split(' ')[0]}`}>{card.rarity}</span>
                </div>
                <span className={`w-2 h-2 rounded-full ${getStatusIndicator(card.status)}`}></span>
              </div>
              
              <div className="text-center mt-auto mb-auto z-10 px-1">
                <h3 className="text-bento-text transition-colors text-[12px] font-bold leading-tight mb-2">
                  {card.name}
                </h3>
                <p className="text-[9px] text-bento-muted leading-relaxed line-clamp-3">
                  {card.mission}
                </p>
              </div>
              
              <div className="text-[8px] text-bento-muted/70 font-mono text-center z-10 mt-2 flex flex-col gap-1">
                <span className="uppercase truncate border-t border-bento-border/50 pt-2">{card.category}</span>
                {card.masteryXp && <span className="text-bento-blue font-bold tracking-widest">{card.masteryXp} XP</span>}
                {scoreById.has(card.id) && <span className="text-bento-purple font-bold tracking-widest">ROUTER {scoreById.get(card.id)!.toFixed(2)}</span>}
              </div>
              
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            </div>
          ))}
          {filteredCards.length === 0 && (
            <div className="col-span-full py-12 text-center text-bento-muted font-mono text-[11px]">
              {routed?.hold ? 'HELD_BY_SAFETY_GATE' : 'NO_CARDS_FOUND // ADJUST_PARAMETERS'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
