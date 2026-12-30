import authService from "../services/authService.js";

const login = async (req, res) => {
  try {
    console.log("Login Request Body:", req.body);

    const loginData = req.body;

    const data = await authService.login(loginData);

    if (!data) {
      return res.status(401).json({
        success: false,
        error: null,
        data: null,
        message: "Invalid email or password",
      });
    }

    res.status(200).json({
      success: true,
      error: null,
      data,
      message: "Login successful",
    });
  } catch (err) {
    console.error("Error during login", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Wrong Password",
    });
  }
};

const register = async (req, res) => {
  try {
    console.log("Register Request Body:", req.body);

    const userData = req.body;

    const data = await authService.register(userData);

    res.status(201).json({
      success: true,
      error: null,
      data,
      message: "User registered successfully",
    });
  } catch (err) {
    console.error("Error registering user", err);

    res.status(500).json({
      success: false,
      error: err.message,
      data: null,
      message: "Internal Server Error",
    });
  }
};

export default {
  login,
  register,
};