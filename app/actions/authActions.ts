'use server';

import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { AuthenticationError } from '@/lib/permissions';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function registerUser(input: RegisterInput) {
  try {
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) {
      return {
        success: false,
        error: 'Email already registered',
      };
    }

    // Create new user with default 'user' role
    const user = await User.create({
      email: input.email,
      password: input.password,
      name: input.name,
      role: 'user',
      isActive: true,
    });

    return {
      success: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Error registering user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to register user',
    };
  }
}

export async function loginUser(input: LoginInput) {
  try {
    await connectDB();

    // Find user by email
    const user = await User.findOne({ email: input.email }).select('+password');
    if (!user) {
      return {
        success: false,
        error: 'Invalid email or password',
      };
    }

    // Check if user is active
    if (!user.isActive) {
      return {
        success: false,
        error: 'User account is inactive',
      };
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(input.password);
    if (!isPasswordValid) {
      return {
        success: false,
        error: 'Invalid email or password',
      };
    }

    return {
      success: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Error logging in user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to login',
    };
  }
}

export async function getUserById(userId: string) {
  try {
    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      return null;
    }

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  } catch (error) {
    console.error('Error fetching user:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch user');
  }
}

export async function updateUserRole(userId: string, newRole: 'admin' | 'agent' | 'user', adminId: string) {
  try {
    await connectDB();

    // Verify admin permission
    const admin = await User.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      throw new AuthenticationError('Only admins can update user roles');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true }
    );

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return {
      success: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Error updating user role:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update user role',
    };
  }
}

export async function deactivateUser(userId: string, adminId: string) {
  try {
    await connectDB();

    // Verify admin permission
    const admin = await User.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      throw new AuthenticationError('Only admins can deactivate users');
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return {
      success: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        isActive: user.isActive,
      },
    };
  } catch (error) {
    console.error('Error deactivating user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to deactivate user',
    };
  }
}

export async function getAllUsers(adminId: string) {
  try {
    await connectDB();

    // Verify admin permission
    const admin = await User.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      throw new AuthenticationError('Only admins can view all users');
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });

    return users.map((user) => ({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
      createdAt: user.createdAt,
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch users');
  }
}

export async function createUserAsAdmin(
  userData: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'agent' | 'user';
    department?: string;
  },
  adminId: string
) {
  try {
    await connectDB();

    // Verify admin permission
    const admin = await User.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      throw new AuthenticationError('Only admins can create users');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      return {
        success: false,
        error: 'Email already registered',
      };
    }

    // Create new user
    const user = await User.create({
      email: userData.email,
      password: userData.password,
      name: userData.name,
      role: userData.role,
      department: userData.department,
      isActive: true,
    });

    return {
      success: true,
      data: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Error creating user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create user',
    };
  }
}
