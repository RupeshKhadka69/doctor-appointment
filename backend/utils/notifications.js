const User = require("../models/User");

/**
 * Create and save a notification for a user
 * @param {string} userId - User ID
 * @param {string} message - Notification message
 * @param {string} type - Notification type: 'info', 'warning', 'alert'
 * @param {string} appointmentId - Optional appointment request ID
 * @returns {Promise<object>} - Created notification object
 */
async function createNotification(
  userId,
  message,
  type = "info",
  appointmentId = null,
) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const notification = {
      message,
      type,
      appointmentId: appointmentId || null,
      read: false,
      createdAt: new Date(),
    };

    user.notifications.push(notification);
    await user.save();

    return notification;
  } catch (err) {
    console.error("Error creating notification:", err);
    throw err;
  }
}

/**
 * Mark a notification as read
 * @param {string} userId - User ID
 * @param {string} notificationId - Notification ID (the _id of the notification in the array)
 * @returns {Promise<void>}
 */
async function markNotificationAsRead(userId, notificationId) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const notification = user.notifications.id(notificationId);
    if (notification) {
      notification.read = true;
      await user.save();
    }
  } catch (err) {
    console.error("Error marking notification as read:", err);
    throw err;
  }
}

/**
 * Get unread notifications for a user
 * @param {string} userId - User ID
 * @returns {Promise<array>} - Array of unread notifications
 */
async function getUnreadNotifications(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    return user.notifications
      .filter((n) => !n.read)
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch (err) {
    console.error("Error getting notifications:", err);
    throw err;
  }
}

/**
 * Clear old notifications (keep only recent ones)
 * @param {string} userId - User ID
 * @param {number} daysToKeep - Number of days to keep notifications (default: 30)
 * @returns {Promise<void>}
 */
async function clearOldNotifications(userId, daysToKeep = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    await User.findByIdAndUpdate(userId, {
      $pull: { notifications: { createdAt: { $lt: cutoffDate } } },
    });
  } catch (err) {
    console.error("Error clearing old notifications:", err);
    throw err;
  }
}

module.exports = {
  createNotification,
  markNotificationAsRead,
  getUnreadNotifications,
  clearOldNotifications,
};
