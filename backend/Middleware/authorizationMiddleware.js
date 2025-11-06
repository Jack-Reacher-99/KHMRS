const { ForbiddenError, UnauthorizedError } = require('./errorMiddleware');

// Role definitions matching the project document
const ROLES = {
  ADMIN: 'admin',
  CLERK: 'clerk',
  MANAGER: 'manager',
  CUSTOMER: 'customer'
};

// Check if user has required role(s)
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    const userRole = req.user.role;

    if (!userRole) {
      return next(new ForbiddenError('User role not defined'));
    }

    const hasPermission = allowedRoles.includes(userRole);

    if (!hasPermission) {
      return next(
        new ForbiddenError(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}`
        )
      );
    }

    next();
  };
};

// Specific role checkers
const isAdmin = authorize(ROLES.ADMIN);
const isClerk = authorize(ROLES.CLERK, ROLES.ADMIN);
const isManager = authorize(ROLES.MANAGER, ROLES.ADMIN);
const isCustomer = authorize(ROLES.CUSTOMER);
const isStaff = authorize(ROLES.ADMIN, ROLES.CLERK, ROLES.MANAGER);

// Check if user owns the resource (for customers)
const isOwner = (resourceUserId) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    // Admins and staff can access all resources
    if ([ROLES.ADMIN, ROLES.CLERK, ROLES.MANAGER].includes(req.user.role)) {
      return next();
    }

    // Customers can only access their own resources
    if (req.user._id.toString() !== resourceUserId.toString()) {
      return next(new ForbiddenError('Access denied to this resource'));
    }

    next();
  };
};

// Middleware to check resource ownership from params
const checkOwnership = (paramName = 'userId') => {
  return (req, res, next) => {
    const resourceUserId = req.params[paramName];

    if (!resourceUserId) {
      return next(new Error(`Parameter ${paramName} not found in request`));
    }

    return isOwner(resourceUserId)(req, res, next);
  };
};

module.exports = {
  ROLES,
  authorize,
  isAdmin,
  isClerk,
  isManager,
  isCustomer,
  isStaff,
  isOwner,
  checkOwnership
};
