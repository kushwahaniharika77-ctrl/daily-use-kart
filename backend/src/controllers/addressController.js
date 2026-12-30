
import addressService from "../services/addressService.js";

const addressController = {
  // Add Address
  addAddress: async (req, res) => {
    try {
      const userId = Number(req.user?.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
          data: null,
          message: "Please log in to add an address.",
        });
      }

      // Always use the authenticated user's ID
      const address = await addressService.createAddress({
        ...req.body,
        user_id: userId,
      });

      return res.status(201).json({
        success: true,
        error: null,
        data: address,
        message: "Address added successfully",
      });
    } catch (error) {
      console.error("Error adding address:", error);

      return res.status(500).json({
        success: false,
        error: error.message,
        data: null,
        message: "Failed to add address",
      });
    }
  },

  // Get all addresses for the logged-in user
 getAllAddresses: async (req, res) => {
  try {
    console.log("GET ALL ADDRESSES CONTROLLER CALLED");

    const userId = Number(req.user.id);
    console.log("User ID:", userId);

    const addresses = await addressService.getAllAddresses(userId);
    console.log("Addresses from service:", addresses);

    return res.status(200).json({
      success: true,
      error: null,
      data: addresses,
      message: "Addresses fetched successfully",
    });
  } catch (error) {
    console.error("GET ADDRESSES ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
      data: null,
      message: "Failed to fetch addresses",
    });
  }
},
  // Get one address belonging to the logged-in user
  getAddressById: async (req, res) => {
    try {
      const userId = Number(req.user?.id);
      const addressId = Number(req.params.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
          data: null,
          message: "Please log in to view this address.",
        });
      }

      if (!Number.isInteger(addressId) || addressId <= 0) {
        return res.status(400).json({
          success: false,
          error: "Invalid address ID",
          data: null,
          message: "Please provide a valid address ID.",
        });
      }

      const address = await addressService.getAddressById(
        addressId,
        userId
      );

      if (!address) {
        return res.status(404).json({
          success: false,
          error: "Address not found",
          data: null,
          message: "Address not found",
        });
      }

      return res.status(200).json({
        success: true,
        error: null,
        data: address,
        message: "Address fetched successfully",
      });
    } catch (error) {
      console.error("Error fetching address:", error);

      return res.status(500).json({
        success: false,
        error: "Internal server error",
        data: null,
        message: "Failed to fetch address",
      });
    }
  },

  // Update an address belonging to the logged-in user
  updateAddress: async (req, res) => {
    try {
      const userId = Number(req.user?.id);
      const addressId = Number(req.params.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
          data: null,
          message: "Please log in to update this address.",
        });
      }

      if (!Number.isInteger(addressId) || addressId <= 0) {
        return res.status(400).json({
          success: false,
          error: "Invalid address ID",
          data: null,
          message: "Please provide a valid address ID.",
        });
      }

      const address = await addressService.updateAddress(
        addressId,
        userId,
        req.body
      );

      return res.status(200).json({
        success: true,
        error: null,
        data: address,
        message: "Address updated successfully",
      });
    } catch (error) {
      console.error("Error updating address:", error);

      const notFound = error.message === "Address not found";

      return res.status(notFound ? 404 : 500).json({
        success: false,
        error: notFound ? error.message : "Internal server error",
        data: null,
        message: notFound
          ? "Address not found"
          : "Failed to update address",
      });
    }
  },

  // Delete an address belonging to the logged-in user
  deleteAddress: async (req, res) => {
    try {
      const userId = Number(req.user?.id);
      const addressId = Number(req.params.id);

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
          data: null,
          message: "Please log in to delete this address.",
        });
      }

      if (!Number.isInteger(addressId) || addressId <= 0) {
        return res.status(400).json({
          success: false,
          error: "Invalid address ID",
          data: null,
          message: "Please provide a valid address ID.",
        });
      }

      await addressService.deleteAddress(addressId, userId);

      return res.status(200).json({
        success: true,
        error: null,
        data: null,
        message: "Address deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting address:", error);

      const notFound = error.message === "Address not found";

      return res.status(notFound ? 404 : 500).json({
        success: false,
        error: notFound ? error.message : "Internal server error",
        data: null,
        message: notFound
          ? "Address not found"
          : "Failed to delete address",
      });
    }
  },
};

export default addressController;
