const express = require('express');
const router = express.Router();
const reportController = require('../Controllers/reportController');

router.get('/night-audit', reportController.getNightAudit);
router.get('/occupancy', reportController.getOccupancyReport);
router.get('/revenue', reportController.getRevenueReport);
router.get('/projected-occupancy', reportController.getProjectedOccupancy);
router.get('/travel-company-statement/:companyId', reportController.getTravelCompanyStatement);

module.exports = router;
