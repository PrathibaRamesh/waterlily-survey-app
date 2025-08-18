const { getDb } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Survey {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.title = data.title;
    this.description = data.description;
    this.questions = typeof data.questions === 'string' ? data.questions : JSON.stringify(data.questions);
    this.isActive = data.isActive !== undefined ? data.isActive : true;
  }

  // Create a new survey
  static async create(surveyData) {
    const db = getDb();
    const survey = new Survey(surveyData);

    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO surveys (id, title, description, questions, is_active)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.run(sql, [
        survey.id,
        survey.title,
        survey.description,
        survey.questions,
        survey.isActive
      ], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(survey);
        }
      });
    });
  }

  // Find survey by ID
  static async findById(id) {
    const db = getDb();

    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM surveys WHERE id = ? AND is_active = 1`;
      
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          const survey = {
            id: row.id,
            title: row.title,
            description: row.description,
            questions: JSON.parse(row.questions),
            isActive: Boolean(row.is_active)
          };
          resolve(survey);
        } else {
          resolve(null);
        }
      });
    });
  }

  // Get all active surveys
  static async findAll() {
    const db = getDb();

    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM surveys WHERE is_active = 1 ORDER BY created_at DESC`;
      
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const surveys = rows.map(row => ({
            id: row.id,
            title: row.title,
            description: row.description,
            questions: JSON.parse(row.questions),
            isActive: Boolean(row.is_active)
          }));
          resolve(surveys);
        }
      });
    });
  }
}

module.exports = Survey;
