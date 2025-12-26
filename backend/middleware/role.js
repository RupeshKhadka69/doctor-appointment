// role middleware: require a specific role (e.g., 'admin')
module.exports = function requireRole(role) {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({ error: "Authorization required" });
    if (req.user.role !== role)
      return res
        .status(403)
        .json({ error: `Forbidden: requires role ${role}` });
    next();
  };
};
