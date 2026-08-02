const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const { configureRoutes } = require('./Routes');
const knex = require('./Models/db');

dotenv.config({ path: '.env' });
require('./Helper/Global');
// Swagger setup
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('trust proxy', 1);

app.use(require('morgan')('dev'));
app.use('/images', express.static(path.join(__dirname, 'Assets/images')));

// Root Route for API Server
app.get('/', (req, res) => {
  res.json({
    status: true,
    message: 'MyBackend API Microservice is running',
    version: '1.0.0'
  });
});

// API Routes
configureRoutes(app);
// Swagger documentation setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MyBackend API',
      version: '1.0.0',
      description: 'API documentation for MyBackend microservice',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development Server',
      },
    ],
  },
  apis: [
    path.join(__dirname, './Routes/Apis/*.js')
  ],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


async function startServer() {
  try {
    await knex.migrate.latest({ knexfile: require('./knexfile') });
    console.log('✅ Database migrations up-to-date.');

    app.listen(PORT, () => {
      console.log(`========================================================`);
      console.log(`🚀 MyBackend API Server running at http://localhost:${PORT}`);
      console.log(`========================================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;