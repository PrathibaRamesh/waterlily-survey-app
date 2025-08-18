// backend/models/SurveyResponse.js
const fs = require('fs').promises;
const path = require('path');

class SurveyResponse {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.userId = data.userId;
    this.responses = typeof data.responses === 'string' ? data.responses : JSON.stringify(data.responses);
    this.submittedAt = data.submittedAt || new Date().toISOString();
  }

  // Create a new survey response
  static async create(data) {
    try {
      console.log('Creating new survey response with data:', data);
      const surveyResponse = new SurveyResponse(data);
      await surveyResponse.save();
      console.log('Successfully created survey response:', surveyResponse.id);
      return surveyResponse;
    } catch (error) {
      console.error('Error in SurveyResponse.create:', error);
      throw error;
    }
  }

  // Find a survey response by ID
  static async findById(id) {
    try {
      const responses = await this.loadAll();
      const response = responses.find(r => r.id === id);
      return response ? new SurveyResponse(response) : null;
    } catch (error) {
      console.error('Error finding survey response by ID:', error);
      throw error;
    }
  }

  // Find all survey responses for a specific user
  static async findByUserId(userId) {
    try {
      const responses = await this.loadAll();
      return responses
        .filter(r => r.userId === userId)
        .map(r => new SurveyResponse(r));
    } catch (error) {
      console.error('Error finding survey responses by user ID:', error);
      throw error;
    }
  }

  // Find all survey responses with pagination
  static async findAll(limit = 50, offset = 0) {
    try {
      const responses = await this.loadAll();
      return responses
        .slice(offset, offset + limit)
        .map(r => new SurveyResponse(r));
    } catch (error) {
      console.error('Error finding all survey responses:', error);
      throw error;
    }
  }

  // Get survey statistics
  static async getStats() {
    try {
      const responses = await this.loadAll();
      
      const stats = {
        totalResponses: responses.length,
        responsesByDate: {},
        averageAge: 0,
        genderDistribution: {},
        locationDistribution: {},
        healthStatusDistribution: {},
        incomeDistribution: {},
        carePreferencesDistribution: {}
      };

      if (responses.length === 0) {
        return stats;
      }

      let totalAge = 0;
      let ageCount = 0;

      responses.forEach(response => {
        try {
          const parsedResponses = typeof response.responses === 'string' 
            ? JSON.parse(response.responses) 
            : response.responses;

          // Count responses by date
          const date = response.submittedAt.split('T')[0];
          stats.responsesByDate[date] = (stats.responsesByDate[date] || 0) + 1;

          // Calculate average age
          if (parsedResponses.age && !isNaN(parsedResponses.age)) {
            totalAge += parseInt(parsedResponses.age);
            ageCount++;
          }

          // Gender distribution
          if (parsedResponses.gender) {
            stats.genderDistribution[parsedResponses.gender] = 
              (stats.genderDistribution[parsedResponses.gender] || 0) + 1;
          }

          // Location distribution
          if (parsedResponses.location) {
            stats.locationDistribution[parsedResponses.location] = 
              (stats.locationDistribution[parsedResponses.location] || 0) + 1;
          }

          // Health status distribution
          if (parsedResponses.health_status) {
            stats.healthStatusDistribution[parsedResponses.health_status] = 
              (stats.healthStatusDistribution[parsedResponses.health_status] || 0) + 1;
          }

          // Income distribution
          if (parsedResponses.annual_income) {
            stats.incomeDistribution[parsedResponses.annual_income] = 
              (stats.incomeDistribution[parsedResponses.annual_income] || 0) + 1;
          }

          // Care preferences distribution
          if (parsedResponses.care_preferences) {
            stats.carePreferencesDistribution[parsedResponses.care_preferences] = 
              (stats.carePreferencesDistribution[parsedResponses.care_preferences] || 0) + 1;
          }
        } catch (parseError) {
          console.error('Error parsing response data:', parseError);
        }
      });

      stats.averageAge = ageCount > 0 ? Math.round(totalAge / ageCount) : 0;

      return stats;
    } catch (error) {
      console.error('Error calculating survey statistics:', error);
      throw error;
    }
  }

  // Save this survey response
  async save() {
    try {
      const responses = await SurveyResponse.loadAll();
      
      // Check if this response already exists
      const existingIndex = responses.findIndex(r => r.id === this.id);
      
      if (existingIndex >= 0) {
        responses[existingIndex] = this.toJSON();
        console.log('Updated existing survey response:', this.id);
      } else {
        responses.push(this.toJSON());
        console.log('Added new survey response:', this.id);
      }

      await SurveyResponse.saveAll(responses);
      return this;
    } catch (error) {
      console.error('Error saving survey response:', error);
      throw error;
    }
  }

  // Load all survey responses from file
  static async loadAll() {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      const filePath = path.join(dataDir, 'survey_responses.json');
      
      // Ensure data directory exists
      await fs.mkdir(dataDir, { recursive: true });
      
      try {
        const data = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(data);
        console.log(`Loaded ${parsed.length} survey responses from file`);
        return parsed;
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File doesn't exist, return empty array and create the file
          console.log('Survey responses file not found, creating new one');
          await fs.writeFile(filePath, '[]', 'utf8');
          return [];
        }
        throw error;
      }
    } catch (error) {
      console.error('Error loading survey responses:', error);
      throw error;
    }
  }

  // Save all survey responses to file
  static async saveAll(responses) {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      const filePath = path.join(dataDir, 'survey_responses.json');
      
      // Ensure data directory exists
      await fs.mkdir(dataDir, { recursive: true });
      
      await fs.writeFile(filePath, JSON.stringify(responses, null, 2), 'utf8');
      console.log(`Saved ${responses.length} survey responses to file`);
    } catch (error) {
      console.error('Error saving survey responses:', error);
      throw error;
    }
  }

  // Generate a unique ID for the survey response
  generateId() {
    return `survey_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Convert to JSON object
  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      responses: this.responses,
      submittedAt: this.submittedAt
    };
  }

  // Get responses as parsed object
  getParsedResponses() {
    try {
      return typeof this.responses === 'string' 
        ? JSON.parse(this.responses) 
        : this.responses;
    } catch (error) {
      console.error('Error parsing responses:', error);
      return {};
    }
  }

  // Delete a survey response by ID
  static async deleteById(id) {
    try {
      const responses = await this.loadAll();
      const filteredResponses = responses.filter(r => r.id !== id);
      
      if (filteredResponses.length === responses.length) {
        return false; // No response was deleted
      }
      
      await this.saveAll(filteredResponses);
      return true; // Response was deleted
    } catch (error) {
      console.error('Error deleting survey response:', error);
      throw error;
    }
  }

  // Update a survey response
  async update(newData) {
    try {
      if (newData.responses) {
        this.responses = typeof newData.responses === 'string' 
          ? newData.responses 
          : JSON.stringify(newData.responses);
      }
      
      if (newData.userId) {
        this.userId = newData.userId;
      }

      // Update timestamp
      this.submittedAt = new Date().toISOString();

      await this.save();
      return this;
    } catch (error) {
      console.error('Error updating survey response:', error);
      throw error;
    }
  }
}

module.exports = SurveyResponse;