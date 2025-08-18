-- Survey responses table
CREATE TABLE IF NOT EXISTS survey_responses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  responses TEXT NOT NULL, -- JSON string
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Survey questions/structure (optional, can be hardcoded)
CREATE TABLE IF NOT EXISTS survey_questions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  options TEXT, -- JSON string for select/radio options
  required BOOLEAN DEFAULT FALSE,
  order_index INTEGER
);