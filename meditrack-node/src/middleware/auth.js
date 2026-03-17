function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

function ensureAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.role === 'ADMIN') {
    return next();
  }
  req.flash('error', 'Access denied. Admin privileges required.');
  res.redirect('/medicine');
}

module.exports = { ensureAuthenticated, ensureAdmin };
