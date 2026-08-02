const fs = require('fs');
const pino = require('pino');

// Create a writable stream to a log file
const logStream = fs.createWriteStream('./Logs/.logs', { flags: 'a' });

// Create a logger with file stream
exports.logger = pino(logStream);



