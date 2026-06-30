const authService = require('../services/auth.service');
const { success, created, error } = require('../utils/response');

class AuthController {
  async register(req, res, next) {
    try {
      const { name, email, password, phone } = req.body;
      const result = await authService.register({ name, email, password, phone });
      return created(res, result, 'Registrasi berhasil. Silakan cek email untuk verifikasi.');
    } catch (err) { next(err); }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({
        email, password,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      return success(res, result, 'Login berhasil');
    } catch (err) { next(err); }
  }

  async logout(req, res, next) {
    try {
      const { refresh_token } = req.body;
      await authService.logout(refresh_token);
      return success(res, null, 'Logout berhasil');
    } catch (err) { next(err); }
  }

  async refresh(req, res, next) {
    try {
      const { refresh_token } = req.body;
      if (!refresh_token) {
        return error(res, 'Refresh token diperlukan', 400, 'ERR_VALIDATION');
      }
      const result = await authService.refreshAccessToken(refresh_token);
      return success(res, result, 'Token berhasil diperbarui');
    } catch (err) { next(err); }
  }

  async verifyEmail(req, res, next) {
    try {
      const { token } = req.params;
      await authService.verifyEmail(token);
      return success(res, null, 'Email berhasil diverifikasi');
    } catch (err) { next(err); }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      await authService.forgotPassword(email);
      return success(res, null, 'Jika email terdaftar, link reset password akan dikirim');
    } catch (err) { next(err); }
  }

  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;
      await authService.resetPassword(token, password);
      return success(res, null, 'Password berhasil direset. Silakan login kembali.');
    } catch (err) { next(err); }
  }

  async me(req, res, next) {
    try {
      const userData = req.user.toSafeJSON();
      if (req.userRole === 'owner') {
        const { Restaurant } = require('../models');
        const restaurant = await Restaurant.findOne({ where: { owner_id: req.user.id } });
        if (restaurant) {
          userData.restaurant_id = restaurant.id;
        }
      }
      return success(res, userData, 'Data profil berhasil diambil');
    } catch (err) { next(err); }
  }
}

module.exports = new AuthController();
