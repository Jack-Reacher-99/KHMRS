const TravelCompany = require("../Models/TravelCompany");

// Create a travel company
exports.createTravelCompany = async (req, res) => {
  try {
    const company = await TravelCompany.create(req.body);
    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all travel companies
exports.getAllTravelCompanies = async (req, res) => {
  try {
    const companies = await TravelCompany.find();
    res.status(200).json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get travel company by ID
exports.getTravelCompanyById = async (req, res) => {
  try {
    const company = await TravelCompany.findById(req.params.id);
    if (!company) return res.status(404).json({ message: "Travel company not found" });
    res.status(200).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update travel company
exports.updateTravelCompany = async (req, res) => {
  try {
    const company = await TravelCompany.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!company) return res.status(404).json({ message: "Travel company not found" });
    res.status(200).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete travel company
exports.deleteTravelCompany = async (req, res) => {
  try {
    const company = await TravelCompany.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ message: "Travel company not found" });
    res.status(200).json({ message: "Travel company deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
