const User = require('../Models/User');
const generateToken = require('../Utils/token');
const { responseHelper, validationHelper } = require('../Utils/helpers');
const logger = require('../Utils/logger');
const { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES, PAGINATION } = require('../Constants/config');
const { UserRole } = require('../Constants/enums');

// @desc Register new user
// @route POST /api/auth/register
// @access Public
exports.registerUser = async (req, res) => {
  try {
    const { username, email, password, first_name, last_name, role } = req.body;

    // Validation
    if (!username || !email || !password || !first_name || !last_name) {
      return responseHelper.error(res, ERROR_MESSAGES.REQUIRED_FIELD, HTTP_STATUS.BAD_REQUEST);
    }

    if (!validationHelper.isValidEmail(email)) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_EMAIL, HTTP_STATUS.BAD_REQUEST);
    }

    // Check if user exists
    const userExists = await User.findOne({ $or: [{ username }, { email }] });
    if (userExists) {
      const errorMessage = userExists.username === username
        ? 'Username already exists'
        : 'Email already exists';
      return responseHelper.error(res, errorMessage, HTTP_STATUS.BAD_REQUEST);
    }

    // Create user
    const user = await User.create({
      username,
      email,
      password,
      first_name,
      last_name,
      role: role || UserRole.CUSTOMER
    });

    // Generate token
    const token = generateToken(user._id, user.role);

    logger.info(`New user registered: ${username}`);

    return responseHelper.success(
      res,
      {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role
        },
        token
      },
      SUCCESS_MESSAGES.REGISTRATION_SUCCESS,
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    logger.error(`Registration error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// @desc Login user
// @route POST /api/auth/login
// @access Public
exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log(req.body);

    // Validation
    if (!username || !password) {
      return responseHelper.error(res, ERROR_MESSAGES.REQUIRED_FIELD, HTTP_STATUS.BAD_REQUEST);
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [{ username }, { email: username }]
    });

    if (!user) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    // Check password
    const isPasswordValid = await user.matchPassword(password);
    if (!isPasswordValid) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    logger.info(`User logged in: ${username}`);

    return responseHelper.success(
      res,
      {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role
        },
        token
      },
      SUCCESS_MESSAGES.LOGIN_SUCCESS
    );
  } catch (error) {
    logger.error(`Login error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// @desc Update user by ID
exports.updateUser = async (req, res) => {
  try {
    const { username, password, first_name, last_name } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.username = username || user.username;
    user.first_name = first_name || user.first_name;
    user.last_name = last_name || user.last_name;
    if (password) user.password = password; // hashed via pre-save hook

    await user.save();

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete user by ID
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all users
// @route GET /api/auth/
// @access Private (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT, role } = req.query;

    const query = role ? { role } : {};

    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ created_at: -1 });

    const total = await User.countDocuments(query);

    return responseHelper.paginated(
      res,
      users,
      page,
      limit,
      total,
      SUCCESS_MESSAGES.FETCHED
    );
  } catch (error) {
    logger.error(`Get all users error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// @desc Get single user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status( HTTP_STATUS.NOT_FOUND).json({ message: "User not found" });
    res.status( HTTP_STATUS.OK).json(user);
  } catch (error) {
    res.status( HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};
