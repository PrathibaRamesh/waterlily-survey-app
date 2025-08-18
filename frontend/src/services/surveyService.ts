import axios from 'axios';
import { Question, SurveyResponse } from '../types/survey';

// Define the API response wrapper type
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: any[];
}

class SurveyService {
  private baseURL = 'http://localhost:3001/api';

  private axiosInstance = axios.create({
    baseURL: this.baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async submitSurvey(responses: Record<string, any>): Promise<SurveyResponse> {
    try {
      const response = await this.axiosInstance.post<ApiResponse<SurveyResponse>>('/surveys', {
        userId: this.generateUserId(),
        responses,
      });
      
      // Extract the data property from the API response
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to submit survey');
      }
    } catch (error) {
      console.error('Error submitting survey:', error);
      throw new Error('Failed to submit survey');
    }
  }

  async getSurveyQuestions(): Promise<Question[]> {
    try {
      const response = await this.axiosInstance.get<ApiResponse<Question[]>>('/surveys/questions');
      
      // Extract the data property from the API response
      if (response.data.success) {
        return response.data.data; // This is the actual questions array
      } else {
        throw new Error(response.data.message || 'Failed to fetch questions');
      }
    } catch (error) {
      console.error('Error fetching survey questions:', error);
      // Return hardcoded questions as fallback for development
      return this.getHardcodedQuestions();
    }
  }

  async getSurvey(surveyId: string): Promise<SurveyResponse> {
    try {
      const response = await this.axiosInstance.get<ApiResponse<SurveyResponse>>(`/surveys/${surveyId}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch survey');
      }
    } catch (error) {
      console.error('Error fetching survey:', error);
      throw new Error('Failed to fetch survey');
    }
  }

  async getUserSurveys(userId: string): Promise<SurveyResponse[]> {
    try {
      const response = await this.axiosInstance.get<ApiResponse<SurveyResponse[]>>(`/surveys/user/${userId}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch user surveys');
      }
    } catch (error) {
      console.error('Error fetching user surveys:', error);
      throw new Error('Failed to fetch user surveys');
    }
  }

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Hardcoded questions for Waterlily's long-term care prediction model
  private getHardcodedQuestions(): Question[] {
    return [
      // Demographics
      {
        id: 'age',
        title: 'Age',
        description: 'Please enter your current age',
        type: 'number',
        required: true,
        placeholder: 'e.g., 65'
      },
      {
        id: 'gender',
        title: 'Gender',
        description: 'Please select your gender identity',
        type: 'radio',
        options: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
        required: true
      },
      {
        id: 'location',
        title: 'Location',
        description: 'What state do you currently live in?',
        type: 'select',
        options: [
          'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
          'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
          'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
          'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
          'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
          'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
          'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
          'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
          'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
          'West Virginia', 'Wisconsin', 'Wyoming'
        ],
        required: true
      },
      {
        id: 'household_size',
        title: 'Household Size',
        description: 'How many people live in your household?',
        type: 'number',
        required: true,
        placeholder: 'e.g., 2'
      },
      
      // Health Information
      {
        id: 'health_status',
        title: 'Overall Health Status',
        description: 'How would you rate your overall health?',
        type: 'radio',
        options: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor'],
        required: true
      },
      {
        id: 'chronic_conditions',
        title: 'Chronic Health Conditions',
        description: 'Do you have any of the following chronic conditions? (Select all that apply)',
        type: 'checkbox',
        options: [
          'Diabetes',
          'Heart Disease',
          'Stroke',
          'Alzheimer\'s/Dementia',
          'Arthritis',
          'Cancer',
          'COPD/Lung Disease',
          'Depression/Anxiety',
          'High Blood Pressure',
          'Kidney Disease',
          'None of the above'
        ],
        required: false
      },
      {
        id: 'mobility_assistance',
        title: 'Mobility Assistance',
        description: 'Do you currently use any mobility assistance devices?',
        type: 'radio',
        options: [
          'No assistance needed',
          'Cane/Walking stick',
          'Walker',
          'Wheelchair (manual)',
          'Wheelchair (electric)',
          'Other mobility aid'
        ],
        required: true
      },
      {
        id: 'daily_activities',
        title: 'Daily Living Activities',
        description: 'Which activities of daily living do you need help with? (Select all that apply)',
        type: 'checkbox',
        options: [
          'Bathing/Showering',
          'Dressing',
          'Eating',
          'Using the toilet',
          'Moving around the house',
          'Managing medications',
          'Preparing meals',
          'Shopping/Errands',
          'Managing finances',
          'Housekeeping',
          'Transportation',
          'None - I am independent'
        ],
        required: false
      },

      // Financial Information
      {
        id: 'annual_income',
        title: 'Annual Household Income',
        description: 'What is your approximate annual household income?',
        type: 'select',
        options: [
          'Less than $25,000',
          '$25,000 - $49,999',
          '$50,000 - $74,999',
          '$75,000 - $99,999',
          '$100,000 - $149,999',
          '$150,000 - $199,999',
          '$200,000 or more',
          'Prefer not to say'
        ],
        required: true
      },
      {
        id: 'insurance_coverage',
        title: 'Insurance Coverage',
        description: 'What type of health insurance coverage do you have? (Select all that apply)',
        type: 'checkbox',
        options: [
          'Medicare',
          'Medicaid',
          'Private Insurance',
          'Long-term Care Insurance',
          'Veterans Benefits',
          'No Insurance',
          'Other'
        ],
        required: true
      },
      {
        id: 'savings_assets',
        title: 'Savings and Assets',
        description: 'Approximately what are your total savings and assets (excluding primary residence)?',
        type: 'select',
        options: [
          'Less than $10,000',
          '$10,000 - $49,999',
          '$50,000 - $99,999',
          '$100,000 - $249,999',
          '$250,000 - $499,999',
          '$500,000 - $999,999',
          '$1,000,000 or more',
          'Prefer not to say'
        ],
        required: false
      },
      {
        id: 'care_preferences',
        title: 'Care Preferences',
        description: 'If you needed long-term care, what would be your preferred setting?',
        type: 'radio',
        options: [
          'Stay at home with in-home care',
          'Move to assisted living facility',
          'Move to nursing home',
          'Live with family member',
          'Adult day care programs',
          'Unsure/Need more information'
        ],
        required: true
      },
      {
        id: 'additional_info',
        title: 'Additional Information',
        description: 'Is there any additional information about your health, financial situation, or care preferences that would be helpful for us to know?',
        type: 'textarea',
        required: false,
        placeholder: 'Please share any additional details you think are relevant...'
      }
    ];
  }
}

export const surveyService = new SurveyService();