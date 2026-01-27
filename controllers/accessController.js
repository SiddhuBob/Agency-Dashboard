const AccessModel = require("../models/accessModel");

const createAccess = async (req, res) => {
  try {
    const result = await AccessModel.create(req.body);
    res.json({ message: "Access created", id: result.insertId });
  } catch (err) {
    console.error("createAccess error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getAllAccess = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const client_id = req.query.client_id || null;

    const result = await AccessModel.getAll({ page, limit, search, client_id });
    res.json(result);
  } catch (err) {
    console.error("getAllAccess error:", err);
    res.status(500).json({ error: err.message });
  }
};

const getAccessById = async (req, res) => {
  try {
    const data = await AccessModel.getById(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("getAccessById error:", err);
    res.status(500).json({ error: err.message });
  }
};

const updateAccess = async (req, res) => {
  try {
    await AccessModel.update(req.params.id, req.body);
    res.json({ message: "Access updated" });
  } catch (err) {
    console.error("updateAccess error:", err);
    res.status(500).json({ error: err.message });
  }
};

const deleteAccess = async (req, res) => {
  try {
    await AccessModel.delete(req.params.id);
    res.json({ message: "Access deleted" });
  } catch (err) {
    console.error("deleteAccess error:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createAccess,
  getAllAccess,
  getAccessById,
  updateAccess,
  deleteAccess,
};
