const { Op } = require('sequelize');
const { User, Role, RefreshToken } = require('../models');
const { generateAccessToken, generateRefreshToken, getRefreshTokenExpiry, generateEmailToken, verifyAccessToken } = require('../utils/token');
const { emitToUser } = require('../config/socket');
const emailService = require('./email.service');
const logger = require('../config/logger');

class AuthService {
  async register({ name, email, password, phone }) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      const err = new Error('Email sudah terdaftar');
      err.statusCode = 409;
      err.errorCode = 'ERR_CONFLICT';
      throw err;
    }

    const userRole = await Role.findOne({ where: { name: 'user' } });
    const verificationToken = generateEmailToken();
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await User.create({
      name, email, password, phone,
      role_id: userRole?.id || 2,
      email_verification_token: verificationToken,
      email_verification_expires: verificationExpiry,
    });

    // Send verification email (non-blocking)
    emailService.sendVerificationEmail(user, verificationToken).catch((err) => {
      logger.warn('Failed to send verification email:', err.message);
    });

    const userWithRole = await User.findOne({
      where: { id: user.id },
      include: [{ model: Role, as: 'role' }],
    });

    const accessToken = generateAccessToken(userWithRole);
    const refreshToken = generateRefreshToken();

    await RefreshToken.create({
      user_id: user.id,
      token: refreshToken,
      expires_at: getRefreshTokenExpiry(),
    });

    return { user: userWithRole.toSafeJSON(), accessToken, refreshToken };
  }

  async login({ email, password, ip, userAgent }) {
    const user = await User.findOne({
      where: { email },
      include: [{ model: Role, as: 'role' }],
    });

    if (!user) {
      const err = new Error('Email atau password salah');
      err.statusCode = 401; err.errorCode = 'ERR_AUTH_INVALID'; throw err;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const err = new Error('Email atau password salah');
      err.statusCode = 401; err.errorCode = 'ERR_AUTH_INVALID'; throw err;
    }

    if (!user.is_active) {
      const err = new Error('Akun Anda telah dinonaktifkan. Hubungi admin.');
      err.statusCode = 403; err.errorCode = 'ERR_AUTH_UNAUTHORIZED'; throw err;
    }

    await user.update({ last_login: new Date() });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    await RefreshToken.create({
      user_id: user.id,
      token: refreshToken,
      expires_at: getRefreshTokenExpiry(),
      ip_address: ip,
      user_agent: userAgent,
    });

    return { user: user.toSafeJSON(), accessToken, refreshToken };
  }

  async logout(refreshToken) {
    const token = await RefreshToken.findOne({ where: { token: refreshToken, revoked_at: null } });
    if (token) {
      await token.update({ revoked_at: new Date() });
    }
    return true;
  }

  async refreshAccessToken(refreshToken) {
    const tokenRecord = await RefreshToken.findOne({
      where: { token: refreshToken, revoked_at: null },
      include: [{ model: User, as: 'user', include: [{ model: Role, as: 'role' }] }],
    });

    if (!tokenRecord || !tokenRecord.user) {
      const err = new Error('Refresh token tidak valid'); err.statusCode = 401; err.errorCode = 'ERR_AUTH_INVALID'; throw err;
    }
    if (new Date() > tokenRecord.expires_at) {
      await tokenRecord.update({ revoked_at: new Date() });
      const err = new Error('Refresh token sudah expired'); err.statusCode = 401; err.errorCode = 'ERR_AUTH_INVALID'; throw err;
    }
    if (!tokenRecord.user.is_active) {
      const err = new Error('Akun telah dinonaktifkan'); err.statusCode = 403; err.errorCode = 'ERR_AUTH_UNAUTHORIZED'; throw err;
    }

    const newAccessToken = generateAccessToken(tokenRecord.user);
    return { accessToken: newAccessToken };
  }

  async verifyEmail(token) {
    const user = await User.findOne({
      where: {
        email_verification_token: token,
        email_verification_expires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      const err = new Error('Token verifikasi tidak valid atau sudah expired'); err.statusCode = 400; err.errorCode = 'ERR_VALIDATION'; throw err;
    }

    await user.update({
      is_verified: true,
      email_verified_at: new Date(),
      email_verification_token: null,
      email_verification_expires: null,
    });

    return true;
  }

  async forgotPassword(email) {
    const user = await User.findOne({ where: { email } });
    // Always return success to prevent email enumeration
    if (!user) return true;

    const resetToken = generateEmailToken();
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({
      password_reset_token: resetToken,
      password_reset_expires: resetExpiry,
    });

    emailService.sendPasswordResetEmail(user, resetToken).catch((err) => {
      logger.warn('Failed to send password reset email:', err.message);
    });

    return true;
  }

  async resetPassword(token, newPassword) {
    const user = await User.findOne({
      where: {
        password_reset_token: token,
        password_reset_expires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      const err = new Error('Token reset password tidak valid atau sudah expired'); err.statusCode = 400; err.errorCode = 'ERR_VALIDATION'; throw err;
    }

    await user.update({
      password: newPassword,
      password_reset_token: null,
      password_reset_expires: null,
    });

    // Revoke all refresh tokens for security
    await RefreshToken.update(
      { revoked_at: new Date() },
      { where: { user_id: user.id, revoked_at: null } }
    );

    return true;
  }
}

module.exports = new AuthService();
