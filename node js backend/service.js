import Payment from "./models/Payment.js";

export const savePayment = async (paymentData) => {
  const payment = new Payment({
    productName: paymentData.productName,
    amount: paymentData.amount,
    paymentStatus: "SUCCESS",
  });

  return await payment.save();
};

export const getAllPayments = async () => {
  return await Payment.find().sort({
    createdAt: -1,
  });
};