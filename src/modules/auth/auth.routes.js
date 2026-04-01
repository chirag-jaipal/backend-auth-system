import express from "express";
import { authenticate } from "./auth.middleware.js";
import * as controller from "./auth.controller.js";
import validate from "../../common/middleware/validate.middleware.js";
import RegisterDto from "./dto/register.dto.js";
import LoginDto from "./dto/login.dto.js";
import forgotPasswordDto from "./dto/forgot-password.dto.js";
import ResetPasswordDto from "./dto/reset-password.dto.js";

const router = express.Router();

// PUBLIC
router.post("/register", validate(RegisterDto), controller.register);
router.post("/login", validate(LoginDto), controller.login);
router.post(
  "/forgot-password",
  validate(forgotPasswordDto),
  controller.forgotPassword,
);
router.post(
  "/reset-password",
  validate(ResetPasswordDto),
  controller.resetPassword,
);
router.get("/verify-email", controller.verifyEmail);
router.post("/refresh-token", controller.refreshToken);

// PROTECTED
router.get("/me", authenticate, controller.getMe);
router.post("/logout", authenticate, controller.logout);

export default router;
