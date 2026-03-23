require('dotenv').config();

const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const passport = require('passport');
const flash = require('express-flash');
const methodOverride = require('method-override');
const path = require('path');
const { Pool } = require('pg');

const { sequelize } = require('./models');
const initializePassport = require('./config/passport');

// Route imports
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const medicineRoutes = require('./routes/medicine');
const scanRoutes = require('./routes/scan');
const analyticsRoutes = require('./routes/analytics');

// Initialize AI Monitoring Agent
require('./services/expiryScheduler');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Passport
initializePassport(passport);

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));

// Session with PostgreSQL store
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(
  session({
    store: new pgSession({
      pool: pgPool,
      tableName: 'session',
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET || 'meditrack-fallback-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

// Routes
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', medicineRoutes);
app.use('/scan', scanRoutes);
app.use('/analytics', analyticsRoutes);

// Start server
async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected successfully');

    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synchronized');

    app.listen(PORT, () => {
      console.log(`🚀 MediTrack server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

start();
