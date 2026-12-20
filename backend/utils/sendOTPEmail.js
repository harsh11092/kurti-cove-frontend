const nodemailer = require("nodemailer");

const sendOTPEmail = async (email, otp) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",

      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Kurti Cover Admin" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Kurti Cover - Email Verification OTP",

      html: `
        <div style="font-family: Arial, sans-serif; background:#f5f3e8; padding:35px;">
          <div style="max-width:500px; margin:auto; background:#fffefa; padding:35px; border-radius:18px;">

            <h2 style="color:#194c35; text-align:center;">
              Kurti Cover
            </h2>

            <h3 style="color:#263b2d;">
              Verify Your Email
            </h3>

            <p style="color:#687568;">
              Use the verification code below to continue creating your admin account.
            </p>

            <div style="background:#194c35; color:white; padding:20px; text-align:center; border-radius:12px; font-size:30px; font-weight:bold; letter-spacing:8px;">
              ${otp}
            </div>

            <p style="color:#687568; margin-top:25px;">
              This OTP is valid for 5 minutes. Do not share it with anyone.
            </p>

            <p style="color:#194c35; margin-top:25px;">
              Regards,<br/>
              Kurti Cover Team
            </p>

          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return true;
  } catch (error) {
    console.error("OTP Email Error:", error);
    throw new Error("Unable to send verification email.");
  }
};

module.exports = sendOTPEmail;