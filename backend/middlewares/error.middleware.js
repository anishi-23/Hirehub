export function notFoundHandler(frontendIndexExists, frontendIndex) {
  return (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({ success: false, message: "API endpoint not found" });
    }
    if (req.method !== "GET") return next();
    if (frontendIndexExists()) {
      return res.sendFile(frontendIndex);
    }
    return res.status(404).json({ success: false, message: "Not found" });
  };
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);

  if (error?.name === "MulterError") {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "File size exceeds the 10MB limit."
        : error.message;
    return res.status(400).json({ success: false, message });
  }
  if (error?.name === "ValidationError") {
    const firstMessage = Object.values(error.errors || {})[0]?.message || "Invalid input data.";
    return res.status(400).json({ success: false, message: firstMessage });
  }
  if (error?.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource identifier." });
  }
  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "value";
    return res.status(400).json({
      success: false,
      message: `An account or record with that ${field} already exists.`,
    });
  }

  return res.status(error?.statusCode || 500).json({
    success: false,
    message: error?.statusCode ? error.message : "Internal Server Error",
  });
}
