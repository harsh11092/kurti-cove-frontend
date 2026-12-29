
import api from "./api";

// Create customer order
export const createCustomerOrder = async (orderData) => {
  return api("/customer-orders", {
    method: "POST",
    body: orderData,
  });
};

// Get all orders of logged-in customer
export const getCustomerOrders = async () => {
  return api("/customer-orders", {
    method: "GET",
  });
};

// Get single customer order details
export const getCustomerOrder = async (orderId) => {
  return api(`/customer-orders/${encodeURIComponent(orderId)}`, {
    method: "GET",
  });
};