import React, { useState } from 'react';
import { Question, ValidationError } from '../../types/survey';
import QuestionCard from './QuestionCard';
import Button from '../UI/Button';

interface SurveyFormProps {
  questions: Question[];
  onSubmit: (responses: Record<string, any>) => void;
  loading?: boolean;
}

const SurveyForm: React.FC<SurveyFormProps> = ({ questions, onSubmit, loading = false }) => {
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [currentPage, setCurrentPage] = useState(0);

  // Add defensive check for questions array
  if (!questions || !Array.isArray(questions)) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <div className="text-gray-500">Loading questions...</div>
      </div>
    );
  }

  // Early return if questions array is empty
  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <div className="text-gray-500">No questions available.</div>
      </div>
    );
  }

  const questionsPerPage = 3;
  const totalPages = Math.ceil(questions.length / questionsPerPage);
  const currentQuestions = questions.slice(
    currentPage * questionsPerPage,
    (currentPage + 1) * questionsPerPage
  );

  const handleInputChange = (questionId: string, value: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));

    // Clear error for this question if it exists
    setErrors(prev => prev.filter(error => error.questionId !== questionId));
  };

  const validateCurrentPage = (): boolean => {
    const newErrors: ValidationError[] = [];

    currentQuestions.forEach(question => {
      const value = responses[question.id];
      
      if (question.required && (!value || (Array.isArray(value) && value.length === 0))) {
        newErrors.push({
          questionId: question.id,
          message: 'This field is required'
        });
      }

      // Validate email format
      if (question.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        newErrors.push({
          questionId: question.id,
          message: 'Please enter a valid email address'
        });
      }

      // Validate number ranges
      if (question.type === 'number' && value) {
        if (question.id === 'age' && (value < 0 || value > 120)) {
          newErrors.push({
            questionId: question.id,
            message: 'Please enter a valid age between 0 and 120'
          });
        }
        if (question.id === 'household_size' && value < 1) {
          newErrors.push({
            questionId: question.id,
            message: 'Household size must be at least 1'
          });
        }
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const validateAllResponses = (): boolean => {
    const newErrors: ValidationError[] = [];

    questions.forEach(question => {
      const value = responses[question.id];
      
      if (question.required && (!value || (Array.isArray(value) && value.length === 0))) {
        newErrors.push({
          questionId: question.id,
          message: 'This field is required'
        });
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleNext = () => {
    if (validateCurrentPage() && currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    
    if (validateAllResponses()) {
      onSubmit(responses);
    } else {
      // Navigate to first page with errors
      const firstErrorPage = Math.floor(
        questions.findIndex(q => errors.some(e => e.questionId === q.id)) / questionsPerPage
      );
      if (firstErrorPage >= 0) {
        setCurrentPage(firstErrorPage);
      }
    }
  };

  const getErrorForQuestion = (questionId: string): string | undefined => {
    return errors.find(error => error.questionId === questionId)?.message;
  };

  const progress = ((currentPage + 1) / totalPages) * 100;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Page {currentPage + 1} of {totalPages}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Questions for current page */}
        {currentQuestions.map(question => (
          <QuestionCard
            key={question.id}
            question={question}
            value={responses[question.id]}
            onChange={(value) => handleInputChange(question.id, value)}
            error={getErrorForQuestion(question.id)}
          />
        ))}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-6">
          <Button
            onClick={handlePrevious}
            disabled={currentPage === 0}
            variant="outline"
          >
            Previous
          </Button>

          <div className="flex space-x-4">
            {currentPage < totalPages - 1 ? (
              <Button
                onClick={handleNext}
                variant="primary"
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={loading}
                variant="primary"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'Submit Survey'
                )}
              </Button>
            )}
          </div>
        </div>
      </form>

      {/* Error Summary */}
      {errors.length > 0 && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="text-red-800 font-medium mb-2">Please fix the following errors:</h4>
          <ul className="text-red-700 text-sm space-y-1">
            {errors.map((error, index) => {
              const question = questions.find(q => q.id === error.questionId);
              return (
                <li key={index}>
                  • {question?.title}: {error.message}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SurveyForm;