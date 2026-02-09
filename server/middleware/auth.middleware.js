import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      if (!token || token === "undefined" || token === "null") {
        return res
          .status(401)
          .json({ success: false, message: "Invalid Token Format" });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.userId).select("-password");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      req.user = user;

      next();
    } catch (error) {
      console.log(error);
      return res.status(401).json({
        success: false,
        message: "Not authorized - invalid token",
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: "Not authorized - no token",
    });
  }
};
