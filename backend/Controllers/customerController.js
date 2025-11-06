const Customer = require('../Models/Customer');
const { responseHelper, validationHelper } = require('../Utils/helpers');
const logger = require('../Utils/logger');
const { HTTP_STATUS, ERROR_MESSAGES, SUCCESS_MESSAGES, PAGINATION } = require('../Constants/config');

// @desc Get all customers
// @route GET /api/customers
// @access Private
exports.getCustomers = async (req, res) => {
  try {
    const { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT, search } = req.query;

    let query = {};
    if (search) {
      query = {
        $or: [
          { first_name: { $regex: search, $options: 'i' } },
          { last_name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { NIC: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const customers = await Customer.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ create_date: -1 });

    const total = await Customer.countDocuments(query);

    return responseHelper.paginated(
      res,
      customers,
      page,
      limit,
      total,
      SUCCESS_MESSAGES.FETCHED
    );
  } catch (error) {
    logger.error(`Get customers error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// @desc Get customer by ID
// @route GET /api/customers/:id
// @access Private
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return responseHelper.error(res, ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }
    
    return responseHelper.success(res, customer, SUCCESS_MESSAGES.FETCHED);
  } catch (error) {
    logger.error(`Get customer by ID error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// @desc Add new customer
// @route POST /api/customers
// @access Private
exports.addCustomer = async (req, res) => {
  try {
    const { NIC, first_name, last_name, email, contact_no } = req.body;

    // Validation
    if (!NIC || !first_name || !last_name || !email || !contact_no) {
      return responseHelper.error(res, ERROR_MESSAGES.REQUIRED_FIELD, HTTP_STATUS.BAD_REQUEST);
    }

    if (!validationHelper.isValidEmail(email)) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_EMAIL, HTTP_STATUS.BAD_REQUEST);
    }

    if (!validationHelper.isValidNIC(NIC)) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_NIC, HTTP_STATUS.BAD_REQUEST);
    }

    if (!validationHelper.isValidPhone(contact_no)) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_PHONE, HTTP_STATUS.BAD_REQUEST);
    }

    // Check for duplicate
    const existingCustomer = await Customer.findOne({
      $or: [{ NIC }, { email }]
    });

    if (existingCustomer) {
      return responseHelper.error(
        res,
        existingCustomer.NIC === NIC
          ? 'Customer with this NIC already exists'
          : 'Customer with this email already exists',
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const customer = new Customer({ NIC, first_name, last_name, email, contact_no });
    const savedCustomer = await customer.save();

    logger.info(`New customer created: ${NIC}`);

    return responseHelper.success(
      res, 
      savedCustomer, 
      SUCCESS_MESSAGES.CREATED, 
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    logger.error(`Add customer error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.BAD_REQUEST);
  }
};

// @desc Update customer
// @route PUT /api/customers/:id
// @access Private
exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    
    if (!customer) {
      return responseHelper.error(res, ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    // Validate email if provided
    if (req.body.email && req.body.email !== customer.email) {
      if (!validationHelper.isValidEmail(req.body.email)) {
        return responseHelper.error(res, ERROR_MESSAGES.INVALID_EMAIL, HTTP_STATUS.BAD_REQUEST);
      }
      // Check if email already exists
      const emailExists = await Customer.findOne({ email: req.body.email });
      if (emailExists) {
        return responseHelper.error(res, 'Email already in use', HTTP_STATUS.BAD_REQUEST);
      }
    }

    // Validate phone if provided
    if (req.body.contact_no && !validationHelper.isValidPhone(req.body.contact_no)) {
      return responseHelper.error(res, ERROR_MESSAGES.INVALID_PHONE, HTTP_STATUS.BAD_REQUEST);
    }

    // Update fields
    customer.NIC = req.body.NIC || customer.NIC;
    customer.first_name = req.body.first_name || customer.first_name;
    customer.last_name = req.body.last_name || customer.last_name;
    customer.email = req.body.email || customer.email;
    customer.contact_no = req.body.contact_no || customer.contact_no;
    customer.modify_date = Date.now();

    const updatedCustomer = await customer.save();
    
    logger.info(`Customer updated: ${customer.NIC}`);
    
    return responseHelper.success(res, updatedCustomer, SUCCESS_MESSAGES.UPDATED);
  } catch (error) {
    logger.error(`Update customer error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.BAD_REQUEST);
  }
};

// @desc Delete customer
// @route DELETE /api/customers/:id
// @access Private (Admin only)
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return responseHelper.error(res, ERROR_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await Customer.findByIdAndDelete(req.params.id);
    
    logger.info(`Customer deleted: ${customer.NIC}`);
    
    return responseHelper.success(res, null, SUCCESS_MESSAGES.DELETED);
  } catch (error) {
    logger.error(`Delete customer error: ${error.message}`);
    return responseHelper.error(res, error.message, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};
