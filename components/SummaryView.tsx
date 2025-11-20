import React from 'react';
import { SummaryData } from '../types';
import { BookOpen, Sparkles } from 'lucide-react';

interface SummaryViewProps {
  data: SummaryData;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ data }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{data.title}</h2>
        </div>
        
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-600 leading-relaxed">{data.summary}</p>
        </div>
      </div>

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> Key Takeaways
        </h3>
        <ul className="space-y-3">
          {data.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center shadow-sm">
                {idx + 1}
              </span>
              <span className="text-slate-800 pt-0.5">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};