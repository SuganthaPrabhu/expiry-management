const express = require('express');
const passport = require('passport');
const router = express.Router();

// GET /login
router.get('/login', (req, res) => {
  const error = req.flash('error');
  const logout = req.query.logout !== undefined;
  res.render('login', { error: error.length > 0 ? error[0] : null, logout });
});

// POST /login
router.post(
  '/login',
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login?error',
    failureFlash: true,
  })
);

// POST /logout
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/login?logout');
  });
});

// Also support GET /logout for convenience
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/login?logout');
  });
});

module.exports = router;
