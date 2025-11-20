import React, { useState } from 'react';
import { Brain, List, BookOpen, ArrowLeft, Loader2, MessageCircleQuestion, LayoutGrid } from 'lucide-react';
import FileUpload from './components/FileUpload';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import { SummaryView } from './components/SummaryView';
import QAView from './components/QAView';
import { generateStudyContent } from './services/geminiService';
import { StudyMode, AnalysisResult, Flashcard, QuizQuestion, SummaryData } from './types';

const App = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeMode, setActiveMode] = useState<StudyMode | null>(null);

  // Reset result when mode changes, but keep image
  const handleModeSelect = async (mode: StudyMode) => {
    if (!image) return;
    
    setActiveMode(mode);
    setError(null);
    setResult(null); // Clear previous result immediately

    // Special handling for QA mode (interactive chat)
    if (mode === StudyMode.QA) {
      // For QA, we don't need to pre-fetch data, the component handles it
      setResult({ type: StudyMode.QA, data: null });
      return;
    }

    setLoading(true);
    
    try {
      const data = await generateStudyContent(image, mode);
      setResult({ type: mode, data } as AnalysisResult);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze content. Please check your API key and try again.");
      setActiveMode(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setResult(null);
    setActiveMode(null);
    setError(null);
  };

  const handleBackToMenu = () => {
    setResult(null);
    setActiveMode(null);
    setError(null);
  };

  const ModeCard = ({ mode, icon: Icon, title, desc, color }: any) => (
    <button 
      onClick={() => handleModeSelect(mode)}
      className={`flex flex-col items-start p-6 rounded-2xl border-2 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
        ${color} bg-white border-transparent shadow-sm hover:shadow-md`}
    >
      <div className="p-3 rounded-xl bg-white/50 mb-4 shadow-sm">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-bold text-lg text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 leading-snug">{desc}</p>
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-600 cursor-pointer" onClick={handleReset}>
            <div className="bg-brand-600 text-white p-1.5 rounded-lg">
              <Brain className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">Studylens</span>
          </div>
          
          {image && (
            <button 
              onClick={handleReset}
              className="text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
              title="This will clear the current image"
            >
              <ArrowLeft className="w-4 h-4" /> Upload New
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        
        {/* Error Banner */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
             <div className="w-2 h-2 rounded-full bg-red-500" />
             {error}
          </div>
        )}

        {/* Initial State: Upload */}
        {!image && (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
                Turn your notes into <span className="text-brand-600">superpowers</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-lg mx-auto">
                Upload any textbook page, slide, or handwritten note. Studylens will generate quizzes, flashcards, and summaries instantly.
              </p>
            </div>
            <FileUpload onImageSelected={setImage} />
          </div>
        )}

        {/* Mode Selection State */}
        {image && !result && !loading && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 fade-in duration-500">
             <div className="flex flex-col md:flex-row gap-8 items-start">
               {/* Preview */}
               <div className="w-full md:w-1/3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3">Source Material</p>
                  <img src={image} alt="Preview" className="w-full rounded-lg border border-slate-100" />
               </div>
               
               {/* Options */}
               <div className="w-full md:w-2/3">
                 <h2 className="text-2xl font-bold text-slate-900 mb-6">What would you like to create?</h2>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ModeCard 
                      mode={StudyMode.FLASHCARDS} 
                      icon={List} 
                      title="Flashcards" 
                      desc="Generate active recall cards to memorize key terms and concepts."
                      color="hover:bg-blue-50 hover:border-blue-200 text-blue-600"
                    />
                    <ModeCard 
                      mode={StudyMode.QUIZ} 
                      icon={Brain} 
                      title="Practice Quiz" 
                      desc="Test your knowledge with multiple choice questions."
                      color="hover:bg-emerald-50 hover:border-emerald-200 text-emerald-600"
                    />
                    <ModeCard 
                      mode={StudyMode.SUMMARY} 
                      icon={BookOpen} 
                      title="Summary" 
                      desc="Get a concise overview and key bullet points."
                      color="hover:bg-violet-50 hover:border-violet-200 text-violet-600"
                    />
                    <ModeCard 
                      mode={StudyMode.QA} 
                      icon={MessageCircleQuestion} 
                      title="Q&A / Doubts" 
                      desc="Chat with an AI tutor about this material."
                      color="hover:bg-orange-50 hover:border-orange-200 text-orange-600"
                    />
                 </div>
               </div>
             </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-700">
            <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-4" />
            <h3 className="text-xl font-semibold text-slate-900">Analyzing your material...</h3>
            <p className="text-slate-500 mt-2">Gemini is reading the text and structuring your study content.</p>
          </div>
        )}

        {/* Result State */}
        {!loading && result && (
          <div className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            {/* Improved Back Navigation */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleBackToMenu}
                  className="group flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-brand-600 hover:border-brand-200 hover:shadow-sm transition-all"
                >
                  <LayoutGrid className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span className="font-medium">Choose another mode</span>
                </button>
                
                <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
                
                <h2 className="text-2xl font-bold text-slate-900 capitalize hidden sm:block">
                  {activeMode === StudyMode.QA ? 'Q&A Session' : activeMode?.toLowerCase()}
                </h2>
              </div>
            </div>

            {/* Mobile Title (visible only on small screens) */}
            <h2 className="text-2xl font-bold text-slate-900 capitalize mb-6 sm:hidden">
               {activeMode === StudyMode.QA ? 'Q&A Session' : activeMode?.toLowerCase()}
            </h2>

            {result.type === StudyMode.FLASHCARDS && <FlashcardView cards={(result.data as Flashcard[])} />}
            {result.type === StudyMode.QUIZ && <QuizView questions={(result.data as QuizQuestion[])} />}
            {result.type === StudyMode.SUMMARY && <SummaryView data={(result.data as SummaryData)} />}
            {result.type === StudyMode.QA && image && <QAView image={image} />}
          </div>
        )}

      </main>
    </div>
  );
};

export default App;