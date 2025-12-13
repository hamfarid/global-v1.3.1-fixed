/**
 * Authentication Routes - Password Reset Flow
 * 
 * Endpoints:
 * - POST /api/auth/forgot-password
 * - GET /api/auth/verify-reset-token
 * - POST /api/auth/reset-password
 * - POST /api/auth/login
 * - POST /api/auth/register
 * - POST /api/auth/logout
 * - GET /api/auth/me
 */

const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// In-memory storage for demo (use database in production)
const users = new Map();
const resetTokens = new Map();
const sessions = new Map();

// Initialize demo user
users.set('admin@example.com', {
  id: 1,
  email: 'admin@example.com',
  password: bcrypt.hashSync('admin123', 10),
  name: 'المدير',
  role: 'admin',
  createdAt: new Date()
});

// Config
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const TOKEN_EXPIRY = '24h';
const RESET_TOKEN_EXPIRY = 60 * 60 * 1000; // 1 hour in ms

/**
 * Generate Reset Token
 */
const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Send Reset Email (mock for demo)
 */
const sendResetEmail = async (email, token) => {
  console.log(`📧 [Mock Email] Reset link sent to: ${email}`);
  console.log(`🔗 Reset URL: http://localhost:1051/reset-password?token=${token}`);
  
  // In production, integrate with email service:
  // - SendGrid
  // - AWS SES
  // - Nodemailer with SMTP
  return true;
};

/**
 * POST /api/auth/forgot-password
 * Request password reset email
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'البريد الإلكتروني مطلوب'
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'البريد الإلكتروني غير صالح'
      });
    }
    
    // Check if user exists (but don't reveal this for security)
    const user = users.get(email.toLowerCase());
    
    // Always return success to prevent email enumeration
    if (!user) {
      console.log(`⚠️ Password reset requested for non-existent email: ${email}`);
      return res.json({
        success: true,
        message: 'إذا كان البريد الإلكتروني مسجلاً، ستتلقى رابط إعادة التعيين قريباً'
      });
    }
    
    // Generate reset token
    const resetToken = generateResetToken();
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    // Store token with expiry
    resetTokens.set(hashedToken, {
      userId: user.id,
      email: user.email,
      expires: Date.now() + RESET_TOKEN_EXPIRY,
      used: false
    });
    
    // Send reset email
    await sendResetEmail(email, resetToken);
    
    // Log for audit
    console.log(`🔑 Password reset token generated for: ${email}`);
    
    res.json({
      success: true,
      message: 'تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني'
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء معالجة الطلب'
    });
  }
});

/**
 * GET /api/auth/verify-reset-token
 * Verify if reset token is valid
 */
router.get('/verify-reset-token', (req, res) => {
  try {
    const { token } = req.query;
    
    if (!token) {
      return res.status(400).json({
        valid: false,
        error: 'الرمز مطلوب'
      });
    }
    
    // Hash the token to compare with stored hash
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const tokenData = resetTokens.get(hashedToken);
    
    if (!tokenData) {
      return res.status(400).json({
        valid: false,
        error: 'INVALID_TOKEN'
      });
    }
    
    // Check if token expired
    if (Date.now() > tokenData.expires) {
      resetTokens.delete(hashedToken);
      return res.status(400).json({
        valid: false,
        error: 'TOKEN_EXPIRED'
      });
    }
    
    // Check if token already used
    if (tokenData.used) {
      return res.status(400).json({
        valid: false,
        error: 'TOKEN_USED'
      });
    }
    
    res.json({
      valid: true,
      email: tokenData.email.replace(/(.{2})(.*)(@.*)/, '$1***$3') // Mask email
    });
    
  } catch (error) {
    console.error('Verify token error:', error);
    res.status(500).json({
      valid: false,
      error: 'حدث خطأ أثناء التحقق من الرمز'
    });
  }
});

/**
 * POST /api/auth/reset-password
 * Reset password with valid token
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;
    
    // Validation
    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_TOKEN'
      });
    }
    
    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'كلمة المرور مطلوبة'
      });
    }
    
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'كلمات المرور غير متطابقة'
      });
    }
    
    // Password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'كلمة المرور لا تستوفي متطلبات الأمان'
      });
    }
    
    // Verify token
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const tokenData = resetTokens.get(hashedToken);
    
    if (!tokenData) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_TOKEN'
      });
    }
    
    if (Date.now() > tokenData.expires) {
      resetTokens.delete(hashedToken);
      return res.status(400).json({
        success: false,
        error: 'TOKEN_EXPIRED'
      });
    }
    
    if (tokenData.used) {
      return res.status(400).json({
        success: false,
        error: 'TOKEN_USED'
      });
    }
    
    // Get user
    const user = users.get(tokenData.email);
    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'المستخدم غير موجود'
      });
    }
    
    // Update password
    const hashedPassword = await bcrypt.hash(password, 12);
    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    users.set(tokenData.email, user);
    
    // Mark token as used
    tokenData.used = true;
    resetTokens.set(hashedToken, tokenData);
    
    // Invalidate all existing sessions for this user
    for (const [sessionId, session] of sessions) {
      if (session.userId === user.id) {
        sessions.delete(sessionId);
      }
    }
    
    console.log(`✅ Password reset successful for: ${tokenData.email}`);
    
    res.json({
      success: true,
      message: 'تم تغيير كلمة المرور بنجاح'
    });
    
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء تغيير كلمة المرور'
    });
  }
});

/**
 * POST /api/auth/login
 * User login
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'البريد الإلكتروني وكلمة المرور مطلوبان'
      });
    }
    
    const user = users.get(email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'بيانات الدخول غير صحيحة'
      });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'بيانات الدخول غير صحيحة'
      });
    }
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );
    
    // Create session
    const sessionId = crypto.randomBytes(32).toString('hex');
    sessions.set(sessionId, {
      userId: user.id,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء تسجيل الدخول'
    });
  }
});

/**
 * POST /api/auth/register
 * User registration
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'جميع الحقول مطلوبة'
      });
    }
    
    // Check if user exists
    if (users.has(email.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'البريد الإلكتروني مسجل مسبقاً'
      });
    }
    
    // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        error: 'كلمة المرور لا تستوفي متطلبات الأمان'
      });
    }
    
    // Create user
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = {
      id: users.size + 1,
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: 'user',
      createdAt: new Date()
    };
    
    users.set(email.toLowerCase(), newUser);
    
    // Generate JWT
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );
    
    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    });
    
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء التسجيل'
    });
  }
});

/**
 * POST /api/auth/logout
 * User logout
 */
router.post('/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (authHeader) {
    // In production, invalidate the token/session
    console.log('🚪 User logged out');
  }
  
  res.json({
    success: true,
    message: 'تم تسجيل الخروج بنجاح'
  });
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'غير مصرح'
    });
  }
  
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.get(decoded.email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'المستخدم غير موجود'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
    
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'الجلسة منتهية'
    });
  }
});

/**
 * POST /api/auth/change-password
 * Change password for authenticated user
 */
router.post('/change-password', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'غير مصرح'
      });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.get(decoded.email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'المستخدم غير موجود'
      });
    }
    
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    // Validate current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        error: 'كلمة المرور الحالية غير صحيحة'
      });
    }
    
    // Validate new password
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'كلمات المرور غير متطابقة'
      });
    }
    
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        error: 'كلمة المرور الجديدة لا تستوفي متطلبات الأمان'
      });
    }
    
    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    users.set(decoded.email, user);
    
    res.json({
      success: true,
      message: 'تم تغيير كلمة المرور بنجاح'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ أثناء تغيير كلمة المرور'
    });
  }
});

module.exports = router;

