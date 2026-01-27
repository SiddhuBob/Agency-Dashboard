const Department = require('../models/department.model');

/**
 * CREATE
 */
exports.createDepartment = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    // Check unique name
    const existing = await Department.findByName(name);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Department name already exists'
      });
    }

    const departmentId = await Department.create({ name });

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: {
        id: departmentId,
        name
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * FETCH ALL (pagination + search)
 */
exports.getDepartments = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    const result = await Department.findAll(
      Number(page),
      Number(limit),
      search
    );

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * FETCH BY ID
 */
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.status(200).json({
      success: true,
      data: department
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * UPDATE
 */
exports.updateDepartment = async (req, res) => {
  try {
    const { name } = req.body;
    const { id } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    // Check department exists
    const existingDept = await Department.findById(id);
    if (!existingDept) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Check unique name (optional but recommended)
    const nameExists = await Department.findByName(name);
    if (nameExists && nameExists.id !== Number(id)) {
      return res.status(400).json({
        success: false,
        message: 'Department name already exists'
      });
    }

    await Department.update(id, { name });

    res.status(200).json({
      success: true,
      message: 'Department updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * DELETE
 */
exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    await Department.delete(id);

    res.status(200).json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
