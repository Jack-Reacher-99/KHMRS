/**
 * Database Helper Functions
 * Common database operations to avoid code duplication
 */

const mongoose = require('mongoose');
const { responseHelper } = require('./helpers');
const logger = require('./logger');

/**
 * Find document by ID with error handling
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @param {string} resourceName - Name of resource for error messages
 * @returns {Object|null} Document or null
 */
const findById = async (Model, id, resourceName = 'Resource') => {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return await Model.findById(id);
  } catch (error) {
    logger.error(`Find ${resourceName} by ID error: ${error.message}`);
    throw error;
  }
};

/**
 * Check if document exists by field
 * @param {Model} Model - Mongoose model
 * @param {Object} query - Query object
 * @returns {boolean} True if exists
 */
const exists = async (Model, query) => {
  try {
    const count = await Model.countDocuments(query);
    return count > 0;
  } catch (error) {
    logger.error(`Exists check error: ${error.message}`);
    throw error;
  }
};

/**
 * Paginate query results
 * @param {Model} Model - Mongoose model
 * @param {Object} query - Query object
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {Object} sort - Sort object
 * @param {string} populate - Fields to populate
 * @returns {Object} Paginated results with metadata
 */
const paginate = async (Model, query = {}, page = 1, limit = 10, sort = { createdAt: -1 }, populate = '') => {
  try {
    const skip = (page - 1) * limit;
    
    let queryBuilder = Model.find(query)
      .limit(limit * 1)
      .skip(skip)
      .sort(sort);
    
    if (populate) {
      queryBuilder = queryBuilder.populate(populate);
    }
    
    const [results, total] = await Promise.all([
      queryBuilder.exec(),
      Model.countDocuments(query)
    ]);

    return {
      results,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    };
  } catch (error) {
    logger.error(`Pagination error: ${error.message}`);
    throw error;
  }
};

/**
 * Create document with duplicate check
 * @param {Model} Model - Mongoose model
 * @param {Object} data - Document data
 * @param {Array} uniqueFields - Fields to check for duplicates
 * @returns {Object} Created document
 */
const createWithDuplicateCheck = async (Model, data, uniqueFields = []) => {
  try {
    // Check for duplicates
    if (uniqueFields.length > 0) {
      const orQuery = uniqueFields
        .filter(field => data[field])
        .map(field => ({ [field]: data[field] }));
      
      if (orQuery.length > 0) {
        const existing = await Model.findOne({ $or: orQuery });
        if (existing) {
          const duplicateField = uniqueFields.find(field => existing[field] === data[field]);
          throw new Error(`${duplicateField} already exists`);
        }
      }
    }

    return await Model.create(data);
  } catch (error) {
    logger.error(`Create with duplicate check error: ${error.message}`);
    throw error;
  }
};

/**
 * Update document by ID
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @param {Object} updateData - Data to update
 * @param {Object} options - Update options
 * @returns {Object|null} Updated document
 */
const updateById = async (Model, id, updateData, options = { new: true, runValidators: true }) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return await Model.findByIdAndUpdate(id, updateData, options);
  } catch (error) {
    logger.error(`Update by ID error: ${error.message}`);
    throw error;
  }
};

/**
 * Delete document by ID
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @returns {Object|null} Deleted document
 */
const deleteById = async (Model, id) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }
    return await Model.findByIdAndDelete(id);
  } catch (error) {
    logger.error(`Delete by ID error: ${error.message}`);
    throw error;
  }
};

/**
 * Soft delete document (set deleted flag)
 * @param {Model} Model - Mongoose model
 * @param {string} id - Document ID
 * @returns {Object|null} Updated document
 */
const softDelete = async (Model, id) => {
  try {
    return await updateById(Model, id, { 
      isDeleted: true, 
      deletedAt: new Date() 
    });
  } catch (error) {
    logger.error(`Soft delete error: ${error.message}`);
    throw error;
  }
};

/**
 * Search documents with text search
 * @param {Model} Model - Mongoose model
 * @param {string} searchTerm - Search term
 * @param {Array} searchFields - Fields to search in
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Object} Search results with pagination
 */
const search = async (Model, searchTerm, searchFields = [], page = 1, limit = 10) => {
  try {
    const searchQuery = searchFields.length > 0 && searchTerm
      ? {
          $or: searchFields.map(field => ({
            [field]: { $regex: searchTerm, $options: 'i' }
          }))
        }
      : {};

    return await paginate(Model, searchQuery, page, limit);
  } catch (error) {
    logger.error(`Search error: ${error.message}`);
    throw error;
  }
};

/**
 * Bulk create documents
 * @param {Model} Model - Mongoose model
 * @param {Array} documents - Array of documents to create
 * @returns {Array} Created documents
 */
const bulkCreate = async (Model, documents) => {
  try {
    return await Model.insertMany(documents, { ordered: false });
  } catch (error) {
    logger.error(`Bulk create error: ${error.message}`);
    throw error;
  }
};

/**
 * Count documents by query
 * @param {Model} Model - Mongoose model
 * @param {Object} query - Query object
 * @returns {number} Count
 */
const countDocuments = async (Model, query = {}) => {
  try {
    return await Model.countDocuments(query);
  } catch (error) {
    logger.error(`Count documents error: ${error.message}`);
    throw error;
  }
};

module.exports = {
  findById,
  exists,
  paginate,
  createWithDuplicateCheck,
  updateById,
  deleteById,
  softDelete,
  search,
  bulkCreate,
  countDocuments
};
