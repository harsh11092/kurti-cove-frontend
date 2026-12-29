
import api from "./api";

// CUSTOMER SIGNUP
export const registerCustomer = async (customerData) => {
  return api("/customer-auth/register", {
    method: "POST",
    body: customerData,
  });
};

// VERIFY SIGNUP EMAIL OTP
export const verifyCustomerEmail = async (email, otp) => {
  return api("/customer-auth/verify-email", {
    method: "POST",
    body: { email, otp },
  });
};

// RESEND SIGNUP OTP
export const resendCustomerOTP = async (email) => {
  return api("/customer-auth/resend-otp", {
    method: "POST",
    body: { email },
  });
};

// CUSTOMER LOGIN
export const loginCustomer = async (
  email,
  password,
  rememberMe = false
) => {
  return api("/customer-auth/login", {
    method: "POST",
    body: {
      email,
      password,
      rememberMe,
    },
  });
};

// CUSTOMER LOGOUT
export const logoutCustomer = async () => {
  return api("/customer-auth/logout", {
    method: "POST",
  });
};

// FORGOT PASSWORD
export const forgotCustomerPassword = async (email) => {
  return api("/customer-auth/forgot-password", {
    method: "POST",
    body: { email },
  });
};

// VERIFY PASSWORD RESET OTP
export const verifyCustomerResetOTP = async (email, otp) => {
  return api("/customer-auth/verify-reset-otp", {
    method: "POST",
    body: { email, otp },
  });
};

// RESET PASSWORD
export const resetCustomerPassword = async (
  resetToken,
  newPassword
) => {
  return api("/customer-auth/reset-password", {
    method: "POST",
    body: {
      resetToken,
      newPassword,
    },
  });
};

// GET CUSTOMER PROFILE
export const getCustomerProfile = async () => {
  return api("/customer-auth/me", {
    method: "GET",
  });
};

// UPDATE CUSTOMER PROFILE
export const updateCustomerProfile = async (profileData) => {
  return api("/customer-auth/profile", {
    method: "PUT",
    body: profileData,
  });
};

// CHANGE CUSTOMER PASSWORD
export const changeCustomerPassword = async (
  currentPassword,
  newPassword
) => {
  return api("/customer-auth/change-password", {
    method: "PUT",
    body: {
      currentPassword,
      newPassword,
    },
  });
};

// UPLOAD CUSTOMER PROFILE IMAGE
export const uploadCustomerProfileImage = async (imageFile) => {
  const formData = new FormData();

  formData.append("profileImage", imageFile);

  return api("/customer-auth/profile-image", {
    method: "PUT",
    body: formData,
  });
};
