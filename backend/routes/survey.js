// backend/routes/survey.js
const express = require('express');
const { body, param, validationResult } = require('express-validator');
const SurveyResponse = require('../models/SurveyResponse');
const Survey = require('../models/Survey');
const { getHardcodedQuestions } = require('../utils/defaultQuestions');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// GET /api/surveys/questions - Get survey questions
router.get('/questions', async (req, res) => {
  try {
    // For this implementation, we'll return hardcoded questions
    // In a real application, you might fetch these from the database
    const questions = getHardcodedQuestions();
    
    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    console.error('Error fetching survey questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch survey questions'
    });
  }
});

// POST /api/surveys - Submit a new survey response
router.post('/', [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('responses').isObject().withMessage('Responses must be an object'),
], handleValidationErrors, async (req, res) => {
  try {
    const { userId, responses } = req.body;

    // Validate that required questions are answered
    const requiredQuestions = ['age', 'gender', 'location', 'household_size', 'health_status', 'annual_income', 'insurance_coverage', 'care_preferences'];
    const missingRequired = [];

    requiredQuestions.forEach(questionId => {
      if (!responses[questionId] || responses[questionId] === '') {
        missingRequired.push(questionId);
      }
    });

    if (missingRequired.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields: missingRequired
      });
    }

    // Validate specific field formats
    const validationErrors = [];

    // Age validation
    if (responses.age && (isNaN(responses.age) || responses.age < 0 || responses.age > 120)) {
      validationErrors.push('Age must be a number between 0 and 120');
    }

    // Email validation (if provided)
    if (responses.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(responses.email)) {
      validationErrors.push('Invalid email format');
    }

    // Household size validation
    if (responses.household_size && (isNaN(responses.household_size) || responses.household_size < 1)) {
      validationErrors.push('Household size must be at least 1');
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: validationErrors
      });
    }

    // Create survey response
    const surveyResponseData = {
      userId,
      responses,
      submittedAt: new Date().toISOString()
    };

    const surveyResponse = await SurveyResponse.create(surveyResponseData);

    res.status(201).json({
      success: true,
      message: 'Survey submitted successfully',
      data: {
        id: surveyResponse.id,
        userId: surveyResponse.userId,
        responses: JSON.parse(surveyResponse.responses),
        submittedAt: surveyResponse.submittedAt
      }
    });

  } catch (error) {
    console.error('Error submitting survey:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit survey'
    });
  }
});

// GET /api/surveys/:id - Get a specific survey response
router.get('/:id', [
  param('id').notEmpty().withMessage('Survey ID is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { id } = req.params;
    
    const surveyResponse = await SurveyResponse.findById(id);
    
    if (!surveyResponse) {
      return res.status(404).json({
        success: false,
        message: 'Survey response not found'
      });
    }

    res.json({
      success: true,
      data: surveyResponse
    });

  } catch (error) {
    console.error('Error fetching survey response:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch survey response'
    });
  }
});

// GET /api/surveys/user/:userId - Get all survey responses for a specific user
router.get('/user/:userId', [
  param('userId').notEmpty().withMessage('User ID is required')
], handleValidationErrors, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const surveyResponses = await SurveyResponse.findByUserId(userId);

    res.json({
      success: true,
      data: surveyResponses
    });

  } catch (error) {
    console.error('Error fetching user survey responses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user survey responses'
    });
  }
});

// GET /api/surveys/admin/stats - Get survey statistics (admin endpoint)
router.get('/admin/stats', async (req, res) => {
  try {
    const stats = await SurveyResponse.getStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error fetching survey statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch survey statistics'
    });
  }
});

// GET /api/surveys/admin/responses - Get all survey responses (admin endpoint)
router.get('/admin/responses', async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    const responses = await SurveyResponse.findAll(parseInt(limit), parseInt(offset));

    res.json({
      success: true,
      data: responses
    });

  } catch (error) {
    console.error('Error fetching all survey responses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch survey responses'
    });
  }
});

module.exports = router;