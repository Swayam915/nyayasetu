const usersRepository = require("../users/users.repository");
const { signToken } = require("../../shared/utils/jwt.util");
const {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
} = require("../../shared/errors/app-error");

class AuthService {
  async register({
    name,
    email,
    password,
    role,
    specialization,
    barCouncilId,
    experience,
  }) {
    const allowedPublicRoles = ["user", "lawyer"];
    if (role === "admin") {
      throw new ForbiddenError("Admin accounts cannot be self-registered.");
    }
    const assignedRole = allowedPublicRoles.includes(role) ? role : "user";

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await usersRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError("An account with this email already exists.");
    }

    const user = await usersRepository.createUser({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
      specialization: specialization || "",
      barCouncilId: barCouncilId || "",
      experience: Number(experience) || 0,
    });

    const token = signToken(user._id, user.tokenVersion || 0);

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
        barCouncilId: user.barCouncilId,
        experience: user.experience,
      },
    };
  }

  async login({ email, password, role }) {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await usersRepository.findByEmailWithPassword(normalizedEmail);

    if (!user) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    if (!user.isActive) {
      throw new ForbiddenError("Account deactivated. Please contact support.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    if (user.role !== role) {
      const error = new ForbiddenError("Invalid role selected. Please choose your correct role.");
      error.hint = "Contact your administrator if you believe this is an error.";
      throw error;
    }

    const token = signToken(user._id, user.tokenVersion || 0);

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialization: user.specialization,
        phone: user.phone,
        barCouncilId: user.barCouncilId,
        experience: user.experience,
      },
    };
  }

  async getMe(userId) {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found.");
    }
    return user;
  }

  async updateProfile(userId, profileData = {}) {
    const { name, phone, specialization, barCouncilId, experience } = profileData;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (specialization !== undefined) updates.specialization = specialization.trim();
    if (barCouncilId !== undefined) updates.barCouncilId = barCouncilId.trim();
    if (experience !== undefined) updates.experience = Number(experience) || 0;

    const user = await usersRepository.updateById(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new NotFoundError("User not found.");
    }

    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await usersRepository.findById(userId, "+password");
    if (!user) {
      throw new NotFoundError("User not found.");
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new UnauthorizedError("Current password is incorrect.");
    }

    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return true;
  }
}

module.exports = new AuthService();

