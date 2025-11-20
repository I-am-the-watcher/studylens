import React, { useState } from 'react';
import { Flashcard } from '../types';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';

interface FlashcardViewProps {
  cards: Flashcard[];
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (cards.length === 0) return <div className="text-center p-4">No flashcards generated.</div>;

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
      <div className="w-full flex justify-between items-center mb-4 text-sm text-slate-500 font-medium">
        <span>Card {currentIndex + 1} of {cards.length}</span>
        <span className="bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full text-xs">Study Mode</span>
      </div>

      {/* Card Container */}
      <div 
        className="w-full aspect-[3/2] relative perspective-1000 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ perspective: '1000px' }}
      >
        <div 
          className={`w-full h-full relative transition-all duration-500 transform-style-3d shadow-xl rounded-2xl border border-slate-200 bg-white
            ${isFlipped ? '[transform:rotateY(180deg)]' : ''}
          `}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front */}
          <div className="absolute inset-0 w-full h-full backface-hidden flex flex-col items-center justify-center p-8 text-center" style={{ backfaceVisibility: 'hidden' }}>
            <span className="absolute top-6 left-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Question</span>
            <p className="text-2xl text-slate-800 font-medium leading-relaxed">
              {cards[currentIndex].front}
            </p>
            <div className="absolute bottom-6 text-slate-400 text-xs flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <RotateCw className="w-3 h-3" /> Click to flip
            </div>
          </div>

          {/* Back */}
          <div 
            className="absolute inset-0 w-full h-full backface-hidden flex flex-col items-center justify-center p-8 text-center bg-slate-50 rounded-2xl"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="absolute top-6 left-6 text-xs font-bold text-green-600 uppercase tracking-wider">Answer</span>
            <p className="text-xl text-slate-700 leading-relaxed">
              {cards[currentIndex].back}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mt-8">
        <button 
          onClick={handlePrev}
          className="p-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="px-8 py-3 rounded-xl bg-brand-600 text-white font-medium hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-all active:scale-95"
        >
          {isFlipped ? 'Show Question' : 'Show Answer'}
        </button>
        <button 
          onClick={handleNext}
          className="p-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default FlashcardView;