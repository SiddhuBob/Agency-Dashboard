const EmployeeDocument = require("../models/employeeDocumentModel");

exports.uploadDocuments = async (req, res) => {
  try {
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({ message: "user_id is required" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    // Optional names from frontend
    const names = Array.isArray(req.body.document_name)
      ? req.body.document_name
      : req.body.document_name
        ? [req.body.document_name]
        : [];

    const documents = req.files.map((file, index) => ({
      user_id,
      document: file.filename, // saved filename
      document_name: names[index] || file.originalname
    }));

    const result = await EmployeeDocument.createMultiple(documents);

    res.status(201).json({
      message: "Documents uploaded successfully",
      total: result.affectedRows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.getDocumentsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const docs = await EmployeeDocument.findByUserId(userId);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    await EmployeeDocument.deleteById(id);
    res.json({ message: "Document deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
