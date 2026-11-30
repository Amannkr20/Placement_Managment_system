'use strict';

const express = require('express');
const { getAllSkillsCtrl } = require('../controllers/skillController');

const router = express.Router();

router.get('/', getAllSkillsCtrl);

module.exports = router;

