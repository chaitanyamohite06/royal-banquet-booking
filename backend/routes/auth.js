const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Store OTPs temporarily (in production, use Redis)
const otpStore = new Map();

// Email transporter setup
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Generate OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email
async function sendOTPEmail(email, otp) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Royal Banquet Halls - Email Verification OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 2.5em;">🏰 Royal Banquet Halls</h1>
          <p style="margin: 10px 0; font-size: 1.2em;">Email Verification</p>
        </div>
        
        <div style="background: #f9f9f9; padding: 30px; border-radius: 10px; margin-top: 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">Verify Your Email Address</h2>
          <p style="color: #666; font-size: 16px; line-height: 1.6;">
            Thank you for registering with Royal Banquet Halls! To complete your registration, please use the OTP code below:
          </p>
          
          <div style="background: white; border: 2px dashed #667eea; padding: 20px; margin: 20px 0; text-align: center;">
            <p style="margin: 0; font-size: 14px; color: #666; margin-bottom: 10px;">Your OTP Code:</p>
            <h1 style="font-size: 36px; color: #667eea; margin: 0; letter-spacing: 5px; font-weight: bold;">${otp}</h1>
          </div>
          
          <p style="color: #999; font-size: 14px; text-align: center; margin-top: 20px;">
            This OTP will expire in 10 minutes.<br>
            If you didn't request this OTP, please ignore this email.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
          <p>© 2024 Royal Banquet Halls. All rights reserved.</p>
          <p>Creating memorable events in Pune since 2020</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
}

router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Email already registered',
        code: 'EMAIL_EXISTS'
      });
    }

    // Generate and store OTP
    const otp = generateOTP();
    otpStore.set(email, {
      otp,
      timestamp: Date.now(),
      attempts: 0
    });

    // For demo: Log OTP to console (in production, send email)
    console.log(`🔔 DEMO OTP for ${email}: ${otp}`);
    
    // Try to send email, but don't fail if email not configured
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS && 
          process.env.EMAIL_USER !== 'your-email@gmail.com') {
        await sendOTPEmail(email, otp);
        console.log(`✅ Email sent to ${email}`);
      } else {
        console.log(`⚠️  Email not configured. OTP shown in console for demo.`);
      }
    } catch (emailError) {
      console.log(`⚠️  Email failed, but OTP generated: ${emailError.message}`);
    }

    res.json({ 
      message: 'OTP sent successfully',
      email: email,
      demoMode: !process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com'
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ 
      error: 'Failed to send OTP',
      code: 'SERVER_ERROR'
    });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp, name, phone, password } = req.body;

    // Check OTP
    const storedOTP = otpStore.get(email);
    if (!storedOTP) {
      return res.status(400).json({ 
        error: 'OTP not found or expired',
        code: 'OTP_INVALID'
      });
    }

    // Check if OTP is expired (10 minutes)
    if (Date.now() - storedOTP.timestamp > 600000) {
      otpStore.delete(email);
      return res.status(400).json({ 
        error: 'OTP expired',
        code: 'OTP_EXPIRED'
      });
    }

    // Check if too many attempts
    if (storedOTP.attempts >= 3) {
      otpStore.delete(email);
      return res.status(400).json({ 
        error: 'Too many attempts. Please request a new OTP',
        code: 'OTP_TOO_MANY_ATTEMPTS'
      });
    }

    // Verify OTP
    if (storedOTP.otp !== otp) {
      storedOTP.attempts++;
      return res.status(400).json({ 
        error: 'Invalid OTP',
        code: 'OTP_INVALID',
        attemptsLeft: 3 - storedOTP.attempts
      });
    }

    // OTP is correct, create user
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null, // Phone is optional for OTP registration
        password: hashedPassword
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Clear OTP
    otpStore.delete(email);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ 
      error: 'Verification failed',
      code: 'SERVER_ERROR'
    });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role = 'USER' } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'Email already registered',
        code: 'EMAIL_EXISTS'
      });
    }

    // For backward compatibility, create user directly without OTP
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || '',
        password: hashedPassword,
        role: role
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      error: 'Registration failed',
      code: 'SERVER_ERROR'
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        branchId: user.branchId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Login failed',
      code: 'SERVER_ERROR'
    });
  }
});

router.post('/send-forgot-password-otp', async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (!existingUser) {
      return res.status(404).json({ 
        error: 'Email not found',
        code: 'EMAIL_NOT_FOUND'
      });
    }

    // Generate and store OTP
    const otp = generateOTP();
    otpStore.set(`forgot_${email}`, {
      otp,
      timestamp: Date.now(),
      attempts: 0,
      userId: existingUser.id
    });

    // For demo: Log OTP to console
    console.log(`🔔 DEMO PASSWORD RESET OTP for ${email}: ${otp}`);
    
    // Try to send email, but don't fail if email not configured
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS && 
          process.env.EMAIL_USER !== 'your-email@gmail.com') {
        const forgotPasswordMailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: 'Royal Banquet Halls - Password Reset OTP',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 2.5em;">🏰 Royal Banquet Halls</h1>
                <p style="margin: 10px 0; font-size: 1.2em;">Password Reset</p>
              </div>
              
              <div style="background: #f9f9f9; padding: 30px; border-radius: 10px; margin-top: 20px;">
                <h2 style="color: #333; margin-bottom: 20px;">Reset Your Password</h2>
                <p style="color: #666; font-size: 16px; line-height: 1.6;">
                  We received a request to reset your password for your Royal Banquet Halls account. To proceed, please use the OTP code below:
                </p>
                
                <div style="background: white; border: 2px dashed #667eea; padding: 20px; margin: 20px 0; text-align: center;">
                  <p style="margin: 0; font-size: 14px; color: #666; margin-bottom: 10px;">Your Password Reset OTP:</p>
                  <h1 style="font-size: 36px; color: #667eea; margin: 0; letter-spacing: 5px; font-weight: bold;">${otp}</h1>
                </div>
                
                <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
                  <p style="margin: 0; color: #856404; font-size: 14px;">
                    <strong>Security Notice:</strong> If you didn't request this password reset, please ignore this email. Your account remains secure.
                  </p>
                </div>
                
                <p style="color: #999; font-size: 14px; text-align: center; margin-top: 20px;">
                  This OTP will expire in 10 minutes.<br>
                  For security reasons, never share this code with anyone.
                </p>
              </div>
              
              <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
                <p>© 2024 Royal Banquet Halls. All rights reserved.</p>
                <p>Creating memorable events in Pune since 2020</p>
              </div>
            </div>
          `
        };

        await transporter.sendMail(forgotPasswordMailOptions);
        console.log(`✅ Password reset email sent to ${email}`);
      } else {
        console.log(`⚠️  Email not configured. Password reset OTP shown in console for demo.`);
      }
    } catch (emailError) {
      console.log(`⚠️  Email failed, but OTP generated: ${emailError.message}`);
    }

    res.json({ 
      message: 'Password reset OTP sent successfully',
      email: email,
      demoMode: !process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com'
    });
  } catch (error) {
    console.error('Send forgot password OTP error:', error);
    res.status(500).json({ 
      error: 'Failed to send OTP',
      code: 'SERVER_ERROR'
    });
  }
});

router.post('/verify-forgot-password-otp', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Check OTP
    const storedOTP = otpStore.get(`forgot_${email}`);
    if (!storedOTP) {
      return res.status(400).json({ 
        error: 'OTP not found or expired',
        code: 'OTP_INVALID'
      });
    }

    // Check if OTP is expired (10 minutes)
    if (Date.now() - storedOTP.timestamp > 600000) {
      otpStore.delete(`forgot_${email}`);
      return res.status(400).json({ 
        error: 'OTP expired',
        code: 'OTP_EXPIRED'
      });
    }

    // Check if too many attempts
    if (storedOTP.attempts >= 3) {
      otpStore.delete(`forgot_${email}`);
      return res.status(400).json({ 
        error: 'Too many attempts. Please request a new OTP',
        code: 'OTP_TOO_MANY_ATTEMPTS'
      });
    }

    // Verify OTP
    if (storedOTP.otp !== otp) {
      storedOTP.attempts++;
      return res.status(400).json({ 
        error: 'Invalid OTP',
        code: 'OTP_INVALID',
        attemptsLeft: 3 - storedOTP.attempts
      });
    }

    // OTP is correct, update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: storedOTP.userId },
      data: { password: hashedPassword }
    });

    // Clear OTP
    otpStore.delete(`forgot_${email}`);

    res.json({
      message: 'Password reset successfully',
      success: true
    });
  } catch (error) {
    console.error('Forgot password verification error:', error);
    res.status(500).json({ 
      error: 'Password reset failed',
      code: 'SERVER_ERROR'
    });
  }
});

module.exports = router;
