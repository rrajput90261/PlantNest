import User from "../models/User.js";
import Plant from "../models/Plant.js";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Profile error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};



export const addToWishlist = async (req, res) => {
  try {
    const { plantId } = req.body;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.wishlist.includes(plantId)) {
      return res.status(400).json({
        success: false,
        message: "Plant already in wishlist",
      });
    }

    const plant = await Plant.findById(plantId);

    if (!plant) {
      return res.status(404).json({
        success: false,
        message: "Plant not found",
      });
    }

    user.wishlist.push(plantId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Plant added to wishlist",
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.error("Wishlist error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};



export const addToCart = async (req, res) => {
  try {
    const { plantId, quantity = 1 } = req.body;
    const requestedQuantity = Number(quantity);

    // Validate input
    if (!plantId || !Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid plant and quantity",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const plant = await Plant.findById(plantId);

    if (!plant) {
      return res.status(404).json({
        success: false,
        message: "Plant not found",
      });
    }

    const availableStock = Number(plant.stock ?? 0);

    // Check stock availability
    if (availableStock <= 0) {
      return res.status(400).json({
        success: false,
        message: "This plant is currently out of stock",
      });
    }

    const existingItem = user.cart.find(
      (item) => item.plant.toString() === plantId
    );

    const currentQuantity = existingItem
      ? existingItem.quantity
      : 0;

    const totalQuantity = currentQuantity + requestedQuantity;

    // Check requested quantity against available stock
    if (totalQuantity > availableStock) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableStock} plants are available. You already have ${currentQuantity} in your cart.`,
        availableStock,
        currentQuantity,
      });
    }

    if (existingItem) {
      existingItem.quantity = totalQuantity;
    } else {
      user.cart.push({
        plant: plantId,
        quantity: requestedQuantity,
      });
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Plant added to cart successfully",
      cart: user.cart,
    });
  } catch (error) {
    console.error("Cart error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


export const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select("cart")
      .populate("cart.plant");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      cart: user.cart,
    });
  } catch (error) {
    console.error("Get cart error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select("wishlist")
      .populate("wishlist");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      wishlist: user.wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to get wishlist",
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        name: req.body.name,
        bio: req.body.bio,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateCartQuantity = async (req, res) => {
  try {
    const { plantId } = req.params;
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const plant = await Plant.findById(plantId);

    if (!plant) {
      return res.status(404).json({ message: "Plant not found" });
    }

    if (quantity > plant.stock) {
      return res.status(400).json({
        message: `Only ${plant.stock} items available`,
      });
    }

    const cartItem = user.cart.find(
      (item) => item.plant.toString() === plantId
    );

    if (!cartItem) {
      return res.status(404).json({
        message: "Plant not found in cart",
      });
    }

    cartItem.quantity = quantity;
    await user.save();

    res.status(200).json({
      message: "Cart quantity updated",
      cart: user.cart,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { plantId } = req.params;

    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const existingItem = user.cart.find(
      (item) => item.plant.toString() === plantId
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Plant not found in cart",
      });
    }

    user.cart = user.cart.filter(
      (item) => item.plant.toString() !== plantId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Plant removed from cart successfully",
      cart: user.cart,
    });
  } catch (error) {
    console.error("Remove cart error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};