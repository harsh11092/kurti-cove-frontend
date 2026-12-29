
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = async (endpoint, options = {}) => {
  const {
    method = "GET",
    body,
    headers = {},
  } = options;

  const requestHeaders = {
    ...headers,
  };

  // Detect FormData for image and file uploads
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  // Add JSON content type only for non-FormData requests
  if (body !== undefined && !isFormData) {
    requestHeaders["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,

      // Send HttpOnly session cookie with API requests
      credentials: "include",

      body:
        body !== undefined
          ? isFormData
            ? body
            : JSON.stringify(body)
          : undefined,

      cache: "no-store",
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response.",
    }));

    if (!response.ok) {
      const error = new Error(
        data.message || "Something went wrong. Please try again."
      );

      error.status = response.status;
      error.data = data;

      throw error;
    }

    return data;
  } catch (error) {
    if (error.status) {
      throw error;
    }

    console.error("API Request Error:", error);

    throw new Error(
      "Unable to connect to the server. Please try again later."
    );
  }
};

export default api;
