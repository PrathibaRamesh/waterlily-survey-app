import React from 'react';
import { Question } from '../../types/survey';
import Button from '../UI/Button';

interface SurveyReviewProps {
  responses: Record<string, any>;
  questions: Question[];
  onStartNew?: () => void;
}

const SurveyReview: React.FC<SurveyReviewProps> = ({ responses, questions, onStartNew }) => {
  const formatResponse = (questionId: string, response: any): string => {
    const question = questions.find(q => q.id === questionId);
    
    if (!response || response === '') {
      return 'Not provided';
    }

    if (Array.isArray(response)) {
      return response.length > 0 ? response.join(', ') : 'None selected';
    }

    if (typeof response === 'string' || typeof response === 'number') {
      return response.toString();
    }

    return 'Not provided';
  };

  const getQuestionTitle = (questionId: string): string => {
    const question = questions.find(q => q.id === questionId);
    return question?.title || questionId;
  };

  // Group responses by category for better organization
  const demographicQuestions = ['age', 'gender', 'location', 'household_size'];
  const healthQuestions = ['health_status', 'chronic_conditions', 'mobility_assistance', 'daily_activities'];
  const financialQuestions = ['annual_income', 'insurance_coverage', 'savings_assets', 'care_preferences', 'additional_info'];

  const renderSection = (title: string, questionIds: string[]) => {
    const sectionResponses = questionIds.filter(id => responses.hasOwnProperty(id));
    
    if (sectionResponses.length === 0) {
      return null;
    }

    return (
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
          {title}
        </h3>
        <div className="grid gap-4">
          {sectionResponses.map(questionId => (
            <div key={questionId} className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-700 mb-2">
                {getQuestionTitle(questionId)}
              </h4>
              <p className="text-gray-800">
                {formatResponse(questionId, responses[questionId])}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Survey Submitted Successfully!</h2>
        <p className="text-gray-600">
          Thank you for providing your information. Here's a summary of your responses:
        </p>
      </div>

      {/* Response Summary */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Response Summary</h2>
        
        {renderSection('Demographic Information', demographicQuestions)}
        {renderSection('Health Information', healthQuestions)}
        {renderSection('Financial & Care Information', financialQuestions)}
        
        {/* Additional responses not in predefined categories */}
        {Object.keys(responses).some(key => 
          ![...demographicQuestions, ...healthQuestions, ...financialQuestions].includes(key)
        ) && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
              Other Information
            </h3>
            <div className="grid gap-4">
              {Object.keys(responses)
                .filter(key => ![...demographicQuestions, ...healthQuestions, ...financialQuestions].includes(key))
                .map(questionId => (
                  <div key={questionId} className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-2">
                      {getQuestionTitle(questionId)}
                    </h4>
                    <p className="text-gray-800">
                      {formatResponse(questionId, responses[questionId])}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="text-center space-y-4">
        <div className="space-x-4">
          <Button
            onClick={() => window.print()}
            variant="outline"
          >
            Print Summary
          </Button>
          {onStartNew && (
            <Button
              onClick={onStartNew}
              variant="secondary"
            >
              Take Another Survey
            </Button>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Your response ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
        </p>
      </div>
    </div>
  );
};

export default SurveyReview;