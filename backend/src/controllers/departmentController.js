'use strict';

const { getAllDepartments, getDepartmentById } = require('../models/departmentModel');
const { successResponse, errorResponse } = require('../utils/response');

async function getAllDepartmentsCtrl(req, res, next) {
  try {
    const depts = await getAllDepartments();
    return successResponse(res, depts, 'Departments retrieved.');
  } catch (err) {
    next(err);
  }
}

async function getDepartmentByIdCtrl(req, res, next) {
  try {
    const dept = await getDepartmentById(req.params.id);
    if (!dept) return errorResponse(res, 'Department not found.', 404);
    return successResponse(res, dept, 'Department retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllDepartmentsCtrl, getDepartmentByIdCtrl };

