// CREATE
const Employee = require("../models/employeeModel");
const EmployeeDocument = require("../models/employeeDocumentModel");

exports.createEmployeeWithDocuments = async (req, res) => {
  try {
    // 1️⃣ Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: "Request body is missing" });
    }

    const {
      user_id,
      joining_date,
      salary,
      designation,
      date_of_birth,
      employee_type,
      employee_period,
      description
    } = req.body;

    if (!user_id) return res.status(400).json({ message: "user_id is required" });
    if (!joining_date || !salary || !designation || !employee_type) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // 2️⃣ Create employee details
    const employeeResult = await Employee.create({
      user_id,
      joining_date,
      salary,
      designation,
      date_of_birth,
      employee_type,
      employee_period,
      description
    });

    // 3️⃣ Handle document upload (optional)
    if (req.files && req.files.length > 0) {
      console.log("req.files",req.files)
      // document_name can be single string or array
      const names = Array.isArray(req.body.document_name)
        ? req.body.document_name
        : req.body.document_name
          ? [req.body.document_name]
          : [];

      const documents = req.files.map((file, index) => ({
        user_id,
        document: file.filename, // or file.path if you want full path
        document_name: names[index] || file.originalname
      }));

      const docResult = await EmployeeDocument.createMultiple(documents);

      return res.status(201).json({
        message: "Employee created and documents uploaded successfully",
        employee_id: employeeResult.insertId,
        total_documents: docResult.affectedRows
      });
    }

    // 4️⃣ If no files uploaded
    res.status(201).json({
      message: "Employee created successfully",
      employee_id: employeeResult.insertId,
      total_documents: 0,
      res: res
    });

  } catch (err) {
    console.error("Create Employee Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};




// READ
exports.getEmployeeDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const employee = await Employee.findByUserId(userId);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(employee);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE
exports.updateEmployeeDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    await Employee.updateByUserId(userId, req.body);

    res.json({ message: "Employee details updated" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
