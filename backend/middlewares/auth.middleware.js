import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ success: false, message: "User not authenticated" });
  }

  try {
    const { userId } = jwt.verify(token, process.env.SECRET_KEY);
    req.userId = userId;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "User not authenticated" });
  }
}

export default requireAuth;
