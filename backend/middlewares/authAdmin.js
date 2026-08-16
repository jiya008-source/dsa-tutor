const authAdmin = (req, res, next) => {
  const key = req.headers['x-admin-key'];
  if (!key || key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ success: false, message: 'Not authorized as admin' });
  }
  next();
};

export default authAdmin;