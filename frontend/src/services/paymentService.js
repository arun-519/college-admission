// Payment Service for College Admission Fee
// This service handles payment processing for college admission fees

const PAYMENT_API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Initialize Razorpay payment
export const initiatePayment = async (amount, collegeName, applicationId) => {
  try {
    // For demo purposes, we'll use a mock payment gateway
    // In production, replace this with actual Razorpay/Stripe integration
    
    const paymentData = {
      amount: amount * 100, // Convert to paise (for Razorpay) or cents
      currency: 'INR',
      receipt: `ADM-${Date.now()}`,
      collegeName: collegeName,
      applicationId: applicationId || `APP-${Date.now()}`
    };

    // Simulate API call to backend to create payment order
    // In production, this would call your backend API which creates a Razorpay order
    const response = await fetch(`${PAYMENT_API_URL}/api/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData)
    });

    if (!response.ok) {
      // If backend is not available, use mock payment
      return mockPayment(paymentData);
    }

    const orderData = await response.json();
    return orderData;
  } catch (error) {
    console.warn('Backend payment API not available, using mock payment:', error);
    // Fallback to mock payment for demo
    return mockPayment({
      amount: amount * 100,
      currency: 'INR',
      receipt: `ADM-${Date.now()}`,
      collegeName: collegeName,
      applicationId: applicationId || `APP-${Date.now()}`
    });
  }
};

// Mock payment gateway for demo purposes
const mockPayment = (paymentData) => {
  return new Promise((resolve) => {
    // Simulate payment processing
    setTimeout(() => {
      resolve({
        orderId: `ORDER_${Date.now()}`,
        amount: paymentData.amount,
        currency: paymentData.currency,
        receipt: paymentData.receipt,
        status: 'created'
      });
    }, 500);
  });
};

// Process payment (mock implementation)
export const processPayment = async (paymentDetails) => {
  return new Promise((resolve, reject) => {
    // Simulate payment processing delay
    setTimeout(() => {
      // Mock successful payment
      const paymentResult = {
        paymentId: `PAY_${Date.now()}`,
        orderId: paymentDetails.orderId,
        amount: paymentDetails.amount,
        status: 'success',
        transactionId: `TXN${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        timestamp: new Date().toISOString()
      };

      // Save payment to localStorage for demo
      const payments = JSON.parse(localStorage.getItem('college_payments') || '[]');
      payments.push(paymentResult);
      localStorage.setItem('college_payments', JSON.stringify(payments));

      resolve(paymentResult);
    }, 2000);
  });
};

// Verify payment
export const verifyPayment = async (paymentId) => {
  try {
    // In production, verify with backend
    const payments = JSON.parse(localStorage.getItem('college_payments') || '[]');
    const payment = payments.find(p => p.paymentId === paymentId);
    
    if (payment && payment.status === 'success') {
      return { verified: true, payment };
    }
    
    return { verified: false };
  } catch (error) {
    console.error('Payment verification error:', error);
    return { verified: false, error: error.message };
  }
};

// Get payment history
export const getPaymentHistory = () => {
  try {
    const payments = JSON.parse(localStorage.getItem('college_payments') || '[]');
    return payments;
  } catch (error) {
    console.error('Error getting payment history:', error);
    return [];
  }
};

