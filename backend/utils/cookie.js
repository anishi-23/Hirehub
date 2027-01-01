import jwt from "jsonwebtoken";

export function getCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  };
}

export function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.SECRET_KEY, { expiresIn: "1d" });
  res.cookie("token", token, {
    ...getCookieOptions(),
    maxAge: 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie("token", getCookieOptions());
}
