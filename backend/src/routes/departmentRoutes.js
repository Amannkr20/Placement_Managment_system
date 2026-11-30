'use strict';

const express = require('express');
const { getAllDepartmentsCtrl, getDepartmentByIdCtrl } = require('../controllers/departmentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Allow public/authenticated read
router.get('/', getAllDepartmentsCtrl);
router.get('/:id', getDepartmentByIdCtrl);

module.exports = router;

