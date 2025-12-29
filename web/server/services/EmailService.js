const nodemailer = require('nodemailer');
const crypto = require('crypto');

class EmailService {
  constructor() {
    // Initialize with a default transporter
    this.transporter = null;
    this.isReady = false;
    
    // Setup Ethereal Email for development
    this.initializeEmailService();
  }

  async initializeEmailService() {
    try {
      // Create test account for development
      const testAccount = await nodemailer.createTestAccount();
      
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      this.isReady = true;
      console.log('📧 Development Email Service initialized with Ethereal Email');
      console.log('📧 Test account:', testAccount.user);
      console.log('📧 All emails will be captured for preview (no real emails sent)');
    } catch (error) {
      console.error('Failed to setup Ethereal Email:', error);
      // Fallback to a simple mock transporter
      this.transporter = {
        sendMail: async (mailOptions) => {
          console.log('📧 Mock Email Service - Email would be sent to:', mailOptions.to);
          console.log('📧 Subject:', mailOptions.subject);
          return {
            messageId: 'mock-' + Date.now(),
            response: 'Mock email sent successfully'
          };
        }
      };
      this.isReady = true;
    }
  }

  async ensureReady() {
    if (!this.isReady) {
      await new Promise(resolve => {
        const checkReady = () => {
          if (this.isReady) {
            resolve();
          } else {
            setTimeout(checkReady, 100);
          }
        };
        checkReady();
      });
    }
  }

  generateVerificationToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  async sendVerificationEmail(userEmail, username, verificationToken) {
    await this.ensureReady();
    
    const verificationUrl = `http://localhost:3000/verify-email?token=${verificationToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'nidps-system@security.local',
      to: userEmail,
      subject: '🛡️ NIDPS - Verify Your Email Address',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #6c757d; font-size: 14px; }
            .security-note { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛡️ NIDPS Security Platform</h1>
              <p>Network Intrusion Detection & Prevention System</p>
            </div>
            <div class="content">
              <h2>Welcome, ${username}!</h2>
              <p>Thank you for registering with the NIDPS Security Platform. To complete your account setup and ensure the security of your account, please verify your email address.</p>
              
              <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verify Email Address</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="background: #e9ecef; padding: 10px; border-radius: 4px; word-break: break-all;">
                ${verificationUrl}
              </p>
              
              <div class="security-note">
                <strong>🔒 Security Note:</strong>
                <ul>
                  <li>This verification link will expire in 24 hours</li>
                  <li>If you didn't create this account, please ignore this email</li>
                  <li>Never share your login credentials with anyone</li>
                </ul>
              </div>
              
              <h3>Your Account Details:</h3>
              <ul>
                <li><strong>Username:</strong> ${username}</li>
                <li><strong>Email:</strong> ${userEmail}</li>
                <li><strong>Account Type:</strong> Basic (can be upgraded by administrator)</li>
                <li><strong>Registration Date:</strong> ${new Date().toLocaleDateString()}</li>
              </ul>
              
              <p>Once verified, you'll have access to:</p>
              <ul>
                <li>✅ Basic threat monitoring dashboard</li>
                <li>✅ Real-time security alerts</li>
                <li>✅ 24-hour threat history</li>
                <li>📧 Contact administrator for premium upgrades</li>
              </ul>
            </div>
            <div class="footer">
              <p>© 2025 NIDPS Security Platform | Secure by Design</p>
              <p>This is an automated message. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      
      // For development with Ethereal, log the preview URL
      if (process.env.NODE_ENV !== 'production') {
        console.log('📧 Verification email sent!');
        console.log('📧 Preview URL:', nodemailer.getTestMessageUrl(info));
      }
      
      return {
        success: true,
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info)
      };
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new Error('Failed to send verification email');
    }
  }

  async sendWelcomeEmail(userEmail, username) {
    await this.ensureReady();
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'nidps-system@security.local',
      to: userEmail,
      subject: '🎉 Welcome to NIDPS Security Platform!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #6c757d; font-size: 14px; }
            .feature-box { background: white; border: 1px solid #dee2e6; padding: 15px; border-radius: 6px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to NIDPS!</h1>
              <p>Your account has been successfully verified</p>
            </div>
            <div class="content">
              <h2>Hello ${username},</h2>
              <p>Congratulations! Your email has been verified and your NIDPS Security Platform account is now active.</p>
              
              <div style="text-align: center;">
                <a href="http://localhost:3000" class="button">Access Your Dashboard</a>
              </div>
              
              <h3>🚀 What's Next?</h3>
              
              <div class="feature-box">
                <h4>📊 Explore Your Dashboard</h4>
                <p>Monitor real-time security threats and network activity from your personalized dashboard.</p>
              </div>
              
              <div class="feature-box">
                <h4>🔍 Basic Threat Monitoring</h4>
                <p>View the last 24 hours of threat detection and security alerts for your network.</p>
              </div>
              
              <div class="feature-box">
                <h4>⬆️ Upgrade to Premium</h4>
                <p>Contact your administrator (BALAJI_V_N) to unlock advanced threat intelligence features.</p>
              </div>
              
              <h3>📞 Need Help?</h3>
              <p>If you have any questions or need assistance:</p>
              <ul>
                <li>Contact Administrator: BALAJI_V_N</li>
                <li>Access the help section in your dashboard</li>
                <li>Check our documentation for detailed guides</li>
              </ul>
            </div>
            <div class="footer">
              <p>© 2025 NIDPS Security Platform | Protecting Your Network 24/7</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      return {
        success: true,
        messageId: info.messageId
      };
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = EmailService;