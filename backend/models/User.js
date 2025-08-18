// backend/models/User.js
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

class User {
  constructor(data) {
    this.id = data.id || this.generateId();
    this.email = data.email;
    this.password = data.password; // This should be hashed
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.dateOfBirth = data.dateOfBirth || null;
    this.role = data.role || 'user'; // 'user' or 'admin'
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.lastLoginAt = data.lastLoginAt || null;
    this.emailVerified = data.emailVerified || false;
    this.resetPasswordToken = data.resetPasswordToken || null;
    this.resetPasswordExpires = data.resetPasswordExpires || null;
  }

  // Create a new user
  static async create(userData) {
    try {
      // Hash the password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
      
      const user = new User({
        ...userData,
        password: hashedPassword
      });

      await user.save();
      console.log('Successfully created user:', user.email);
      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const users = await this.loadAll();
      const userData = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      return userData ? new User(userData) : null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  // Find user by ID
  static async findById(id) {
    try {
      const users = await this.loadAll();
      const userData = users.find(u => u.id === id);
      return userData ? new User(userData) : null;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }

  // Authenticate user with email and password
  static async authenticate(email, password) {
    try {
      const user = await this.findByEmail(email);
      if (!user) {
        return null; // User not found
      }

      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return null; // Invalid password
      }

      // Update last login time
      user.lastLoginAt = new Date().toISOString();
      await user.save();

      return user;
    } catch (error) {
      console.error('Error authenticating user:', error);
      throw error;
    }
  }

  // Find all users with pagination
  static async findAll(limit = 50, offset = 0) {
    try {
      const users = await this.loadAll();
      return users
        .slice(offset, offset + limit)
        .map(u => new User(u));
    } catch (error) {
      console.error('Error finding all users:', error);
      throw error;
    }
  }

  // Get user statistics
  static async getStats() {
    try {
      const users = await this.loadAll();
      
      const stats = {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.isActive).length,
        adminUsers: users.filter(u => u.role === 'admin').length,
        verifiedUsers: users.filter(u => u.emailVerified).length,
        registrationsByDate: {}
      };

      users.forEach(user => {
        const date = user.createdAt.split('T')[0];
        stats.registrationsByDate[date] = (stats.registrationsByDate[date] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('Error calculating user statistics:', error);
      throw error;
    }
  }

  // Save user
  async save() {
    try {
      const users = await User.loadAll();
      
      // Update timestamp
      this.updatedAt = new Date().toISOString();
      
      // Check if user already exists
      const existingIndex = users.findIndex(u => u.id === this.id);
      
      if (existingIndex >= 0) {
        users[existingIndex] = this.toJSON();
        console.log('Updated existing user:', this.email);
      } else {
        users.push(this.toJSON());
        console.log('Added new user:', this.email);
      }

      await User.saveAll(users);
      return this;
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  }

  // Update user password
  async updatePassword(newPassword) {
    try {
      const saltRounds = 12;
      this.password = await bcrypt.hash(newPassword, saltRounds);
      this.updatedAt = new Date().toISOString();
      await this.save();
      return this;
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  }

  // Generate password reset token
  async generatePasswordResetToken() {
    try {
      this.resetPasswordToken = crypto.randomBytes(32).toString('hex');
      this.resetPasswordExpires = new Date(Date.now() + 3600000).toISOString(); // 1 hour
      await this.save();
      return this.resetPasswordToken;
    } catch (error) {
      console.error('Error generating reset token:', error);
      throw error;
    }
  }

  // Verify password reset token
  static async findByResetToken(token) {
    try {
      const users = await this.loadAll();
      const userData = users.find(u => 
        u.resetPasswordToken === token && 
        new Date(u.resetPasswordExpires) > new Date()
      );
      return userData ? new User(userData) : null;
    } catch (error) {
      console.error('Error finding user by reset token:', error);
      throw error;
    }
  }

  // Load all users from file
  static async loadAll() {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      const filePath = path.join(dataDir, 'users.json');
      
      // Ensure data directory exists
      await fs.mkdir(dataDir, { recursive: true });
      
      try {
        const data = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(data);
        return parsed;
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File doesn't exist, create empty file
          await fs.writeFile(filePath, '[]', 'utf8');
          return [];
        }
        throw error;
      }
    } catch (error) {
      console.error('Error loading users:', error);
      throw error;
    }
  }

  // Save all users to file
  static async saveAll(users) {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      const filePath = path.join(dataDir, 'users.json');
      
      await fs.mkdir(dataDir, { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(users, null, 2), 'utf8');
    } catch (error) {
      console.error('Error saving users:', error);
      throw error;
    }
  }

  // Generate unique ID
  generateId() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Convert to JSON (excluding sensitive data for API responses)
  toJSON(includeSensitive = true) {
    const json = {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      dateOfBirth: this.dateOfBirth,
      role: this.role,
      isActive: this.isActive,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      lastLoginAt: this.lastLoginAt,
      emailVerified: this.emailVerified
    };

    if (includeSensitive) {
      json.password = this.password;
      json.resetPasswordToken = this.resetPasswordToken;
      json.resetPasswordExpires = this.resetPasswordExpires;
    }

    return json;
  }

  // Get public user data (safe for API responses)
  getPublicData() {
    return this.toJSON(false);
  }
}

module.exports = User;