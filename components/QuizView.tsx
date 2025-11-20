import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle2, XCircle, RefreshCw, Award } from 'lucide-react';

interface QuizViewProps {
  questions: QuizQuestion[];
}

const QuizView: React.FC<QuizViewProps> = ({ questions }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === currentQuestion.correctIndex) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
  };

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center">
        <div className="bg-brand-100 p-4 rounded-full mb-4">
          <Award className="w-12 h-12 text-brand-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Quiz Completed!</h2>
        <p className="text-slate-500 mt-2">You scored</p>
        <div className="text-5xl font-bold text-brand-600 my-4">{percentage}%</div>
        <p className="text-sm text-slate-500 mb-8">
          {score} out of {questions.length} questions correct
        </p>
        <button 
          onClick={resetQuiz}
          className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
        <div 
          className="bg-brand-500 h-full transition-all duration-300 ease-out"
          style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <h3 className="text-xl font-semibold text-slate-900 mb-6">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = currentQuestion.correctIndex === idx;
            const showCorrectness = isAnswered && (isSelected || isCorrect);
            
            let containerClass = "border-slate-200 hover:bg-slate-50 hover:border-slate-300";
            let icon = null;

            if (showCorrectness) {
              if (isCorrect) {
                containerClass = "bg-green-50 border-green-200 text-green-800";
                icon = <CheckCircle2 className="w-5 h-5 text-green-600" />;
              } else if (isSelected) {
                containerClass = "bg-red-50 border-red-200 text-red-800";
                icon = <XCircle className="w-5 h-5 text-red-600" />;
              }
            } else if (isSelected) {
               containerClass = "border-brand-500 bg-brand-50 ring-1 ring-brand-500";
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex justify-between items-center ${containerClass}`}
              >
                <span className="font-medium">{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-6 pt-6 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-1 bg-brand-100 rounded text-brand-600 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Explanation</p>
                <p className="text-slate-600 text-sm mt-1">{currentQuestion.explanation}</p>
              </div>
            </div>
            <button 
              onClick={handleNext}
              className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-colors"
            >
              {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;