import React, { useState, useEffect } from 'react';
import { Question } from './types/survey';
import { surveyService } from './services/surveyService';
import SurveyForm from './components/Survey/SurveyForm';
import SurveyReview from './components/Survey/SurveyReview';
import './styles/index.css';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<'loading' | 'form' | 'review'>('loading');
  const [surveyResponses, setSurveyResponses] = useState<Record<string, any>>({});
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSurveyQuestions();
  }, []);

  const loadSurveyQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedQuestions = await surveyService.getSurveyQuestions();
      setQuestions(fetchedQuestions);
      setCurrentStep('form');
    } catch (err) {
      console.error('Failed to load survey questions:', err);
      setError('Failed to load survey. Please refresh the page to try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSurveySubmit = async (responses: Record<string, any>) => {
    try {
      setLoading(true);
      setError(null);
      
      // Submit survey to backend
      await surveyService.submitSurvey(responses);
      
      // Store responses for review
      setSurveyResponses(responses);
      setCurrentStep('review');
    } catch (err) {
      console.error('Failed to submit survey:', err);
      setError('Failed to submit survey. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartNewSurvey = () => {
    setSurveyResponses({});
    setCurrentStep('form');
    setError(null);
  };

  if (currentStep === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Loading Survey...</h2>
          <p className="text-gray-500 mt-2">Please wait while we prepare your personalized intake form.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.982 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadSurveyQuestions}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Waterlily</h1>
              <p className="text-gray-600 mt-1">Long-Term Care Planning Assessment</p>
            </div>
            <div className="hidden sm:flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Secure & Confidential</p>
                <p className="text-sm text-gray-500">HIPAA Compliant</p>
              </div>
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentStep === 'form' && (
          <div>
            {/* Introduction */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Welcome to Your Long-Term Care Assessment
              </h2>
            </div>

            <SurveyForm
              questions={questions}
              onSubmit={handleSurveySubmit}
              loading={loading}
            />
          </div>
        )}

        {currentStep === 'review' && (
          <SurveyReview
            responses={surveyResponses}
            questions={questions}
            onStartNew={handleStartNewSurvey}
          />
        )}
      </main>
    </div>
  );
};

export default App;