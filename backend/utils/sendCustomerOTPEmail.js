
const nodemailer = require("nodemailer");

const sendCustomerOTPEmail = async (
  email,
  otp,
  purpose = "verification"
) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const isReset = purpose === "reset";

    const mailOptions = {
      from: `"CLOTHS" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: isReset
        ? "CLOTHS - Password Reset OTP"
        : "CLOTHS - Email Verification OTP",

      html: `
        <div style="font-family:Arial,sans-serif;background:#f5f3e8;padding:35px;">
          <div style="max-width:500px;margin:auto;background:#fffefa;padding:35px;border-radius:18px;">
            <h2 style="color:#8b6b45;text-align:center;">CLOTHS</h2>

            <h3 style="color:#3d3026;">
              ${isReset ? "Reset Your Password" : "Verify Your Email"}
            </h3>

            <p style="color:#687568;">
              ${
                isReset
                  ? "Use this OTP to reset your account password."
                  : "Use this OTP to verify your email address and complete your registration."
              }
            </p>

            <div style="background:#8b6b45;color:white;padding:20px;text-align:center;border-radius:12px;font-size:30px;font-weight:bold;letter-spacing:8px;">
              ${otp}
            </div>

            <p style="color:#687568;margin-top:25px;">
              This OTP is valid for 5 minutes. Do not share it with anyone.
            </p>

            <p style="color:#8b6b45;margin-top:25px;">
              Regards,<br/>CLOTHS Team
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Customer OTP Email Error:", error);
    throw new Error("Unable to send OTP email.");
  }
};

module.exports = sendCustomerOTPEmail;
