
const crypto = require("crypto");

const Customer = require("../models/Customer");
const CustomerSession = require("../models/CustomerSession");

const CUSTOMER_SESSION_COOKIE = "cloths-customer-session";

const getCustomerCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

const hashSessionToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

const clearCustomerCookie = (res) => {
  res.clearCookie(
    CUSTOMER_SESSION_COOKIE,
    getCustomerCookieOptions()
  );
};

const protectCustomer = async (req, res, next) => {
  try {
    // Read session token from HttpOnly cookie
    const sessionToken =
      req.cookies?.[CUSTOMER_SESSION_COOKIE];

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Please login to access this resource.",
      });
    }

    // Hash the token before checking MongoDB
    const sessionTokenHash =
      hashSessionToken(sessionToken);

    // Verify session, expiry and revocation status
    const customerSession = await CustomerSession.findOne({
      sessionTokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!customerSession) {
      clearCustomerCookie(res);

      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please login again.",
      });
    }

    // Find the customer associated with this session
    const customer = await Customer.findById(
      customerSession.customerId
    );

    if (!customer) {
      customerSession.revokedAt = new Date();
      await customerSession.save();

      clearCustomerCookie(res);

      return res.status(401).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    if (!customer.isActive) {
      customerSession.revokedAt = new Date();
      await customerSession.save();

      clearCustomerCookie(res);

      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    if (!customer.emailVerified) {
      customerSession.revokedAt = new Date();
      await customerSession.save();

      clearCustomerCookie(res);

      return res.status(403).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    // Attach authenticated customer and session to request
    req.customer = customer;
    req.customerSession = customerSession;

    next();
  } catch (error) {
    console.error("Customer Authentication Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify your session. Please try again.",
    });
  }
};

module.exports = { protectCustomer };
