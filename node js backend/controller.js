import { savePayment, getAllPayments } from "./service.js";

export const makePayment = async (req, res) => {
  try {
    console.log("payment started")
    const { productName, amount } = req.body;

    if (!productName || !amount) {
      return res.status(400).json({
        message: "productName and amount are required",
      });
    }

    const payment = await savePayment({
      productName,
      amount,
    });

    return res.status(200).json({
      success: true,
      message: "Payment Saved Successfully",
      payment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const fetchPayments = async (req, res) => {
  try {
    const payments = await getAllPayments();

    return res.status(200).json(payments);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};