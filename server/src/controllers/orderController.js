import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Plant from "../models/Plant.js";

export const createOrder = async (req, res) => {
  const deductedPlants = [];
  let createdOrder = null;

  try {
    const {
      customerName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      paymentMethod,
    } = req.body;

    // Validate customer details
    if (
      !customerName ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all delivery details",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number",
      });
    }

    if (!/^[0-9]{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit PIN code",
      });
    }

    const allowedMethods = ["Cash on Delivery", "Demo Online Payment"];

    const selectedMethod = paymentMethod || "Cash on Delivery";

    if (!allowedMethods.includes(selectedMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const user = await User.findById(req.user.userId).populate("cart.plant");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.cart.length) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // Validate cart items
    for (const item of user.cart) {
      if (!item.plant) {
        return res.status(400).json({
          success: false,
          message: "A plant in your cart is no longer available",
        });
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid cart quantity",
        });
      }
    }

    // Prepare order items
    const items = user.cart.map((item) => ({
      plant: item.plant._id,
      quantity: item.quantity,
      price: item.plant.price,
    }));

    const totalAmount = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    // Atomically decrease stock
    for (const item of items) {
      const updatedPlant = await Plant.findOneAndUpdate(
        {
          _id: item.plant,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        {
          new: true,
        },
      );

      if (!updatedPlant) {
        // Restore stock already deducted in this checkout
        for (const deducted of deductedPlants) {
          await Plant.updateOne(
            { _id: deducted.plantId },
            { $inc: { stock: deducted.quantity } },
          );
        }

        deductedPlants.length = 0;

        const latestPlant = await Plant.findById(item.plant);

        return res.status(400).json({
          success: false,
          message: latestPlant
            ? `Insufficient stock for ${latestPlant.name}. Available stock: ${latestPlant.stock}`
            : "A plant in your cart is no longer available",
        });
      }

      deductedPlants.push({
        plantId: item.plant,
        quantity: item.quantity,
      });
    }

    // Create order
    createdOrder = await Order.create({
      user: user._id,
      items,
      totalAmount,

      customerName,
      email,
      phone,

      address,
      city,
      state,
      pincode,

      paymentMethod: selectedMethod,
      paymentStatus: "Pending",
      paymentTime: null,
      transactionId: "",

      status: "Pending",
    });

    // Clear cart
    user.cart = [];
    await user.save();

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    // Rollback if order creation or cart update fails
    try {
      if (createdOrder) {
        await Order.findByIdAndDelete(createdOrder._id);
      }

      for (const deducted of deductedPlants) {
        await Plant.updateOne(
          { _id: deducted.plantId },
          { $inc: { stock: deducted.quantity } },
        );
      }
    } catch (rollbackError) {
      console.error("Stock rollback error:", rollbackError);
    }

    res.status(500).json({
      success: false,
      message: "Unable to place order. Please try again.",
    });
  }
};

// GET MY ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.userId,
    })
      .populate("items.plant")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ADMIN: GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.plant")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ADMIN: UPDATE ORDER
export const updateOrderStatus = async (req, res) => {
  console.log("UPDATE ORDER API HIT:", req.params.id);
  console.log("UPDATE DATA:", req.body);

  try {
    const { id } = req.params;
    const { status, paymentStatus, transactionId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    const allowedPaymentStatuses = ["Pending", "Paid", "Failed", "Refunded"];

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    if (
      paymentStatus !== undefined &&
      !allowedPaymentStatuses.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const previousStatus = order.status;

    if (status !== undefined) {
      order.status = status;
    }

    if (paymentStatus !== undefined) {
      order.paymentStatus = paymentStatus;

      if (paymentStatus === "Paid") {
        // Admin should mark Paid only after
        // verifying actual payment/collection.
        order.paymentTime = new Date();
      }

      if (paymentStatus === "Pending") {
        order.paymentTime = null;
      }
    }

    if (transactionId !== undefined) {
      order.transactionId = transactionId;
    }
    console.log("Saving order...");

    await order.save();

    // Restore stock only when order is cancelled for the first time
    if (status === "Cancelled" && previousStatus !== "Cancelled") {
      for (const item of order.items) {
        await Plant.updateOne(
          { _id: item.plant },
          {
            $inc: { stock: item.quantity },
          },
        );
      }
    }

    console.log("Order saved successfully!");
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update order error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
