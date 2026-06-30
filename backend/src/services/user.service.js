const { User, UserProfile, UserAddress, Favorite, Notification, Food, Restaurant } = require('../models');

class UserService {
  async getProfile(userId) {
    let profile = await UserProfile.findOne({ where: { user_id: userId } });
    if (!profile) {
      profile = await UserProfile.create({ user_id: userId });
    }
    return profile;
  }

  async updateProfile(userId, data, file) {
    const profile = await this.getProfile(userId);
    const updates = { ...data };
    if (file) updates.avatar = file.path.replace(/\\/g, '/');
    await profile.update(updates);
    
    // Also update name/phone in User model if provided
    if (data.name || data.phone) {
      const user = await User.findByPk(userId);
      await user.update({
        name: data.name || user.name,
        phone: data.phone || user.phone,
      });
    }
    return profile;
  }

  async getAddresses(userId) {
    return UserAddress.findAll({ where: { user_id: userId }, order: [['is_primary', 'DESC'], ['created_at', 'DESC']] });
  }

  async addAddress(userId, data) {
    if (data.is_primary) {
      await UserAddress.update({ is_primary: false }, { where: { user_id: userId } });
    }
    return UserAddress.create({ ...data, user_id: userId });
  }

  async updateAddress(userId, addressId, data) {
    const address = await UserAddress.findOne({ where: { id: addressId, user_id: userId } });
    if (!address) { const err = new Error('Alamat tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }
    
    if (data.is_primary) {
      await UserAddress.update({ is_primary: false }, { where: { user_id: userId, id: { [require('sequelize').Op.ne]: addressId } } });
    }
    await address.update(data);
    return address;
  }

  async deleteAddress(userId, addressId) {
    const address = await UserAddress.findOne({ where: { id: addressId, user_id: userId } });
    if (!address) { const err = new Error('Alamat tidak ditemukan'); err.statusCode = 404; err.errorCode = 'ERR_NOT_FOUND'; throw err; }
    await address.destroy();
    return true;
  }

  async getFavorites(userId) {
    return Favorite.findAll({
      where: { user_id: userId },
      include: [{
        model: Food, as: 'food',
        include: [{ model: Restaurant, as: 'restaurant', attributes: ['id', 'name'] }],
      }],
      order: [['created_at', 'DESC']],
    });
  }

  async toggleFavorite(userId, foodId) {
    const existing = await Favorite.findOne({ where: { user_id: userId, food_id: foodId } });
    if (existing) {
      await existing.destroy();
      return { favorited: false };
    } else {
      await Favorite.create({ user_id: userId, food_id: foodId });
      return { favorited: true };
    }
  }

  async getNotifications(userId) {
    return Notification.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      limit: 50,
    });
  }

  async markNotificationRead(userId, notifId) {
    const notif = await Notification.findOne({ where: { id: notifId, user_id: userId } });
    if (notif) await notif.update({ is_read: true, read_at: new Date() });
    return true;
  }

  async markAllNotificationsRead(userId) {
    await Notification.update(
      { is_read: true, read_at: new Date() },
      { where: { user_id: userId, is_read: false } }
    );
    return true;
  }
}

module.exports = new UserService();
