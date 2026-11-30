'use strict';

const { getAllSkills } = require('../models/skillModel');
const { successResponse } = require('../utils/response');

async function getAllSkillsCtrl(req, res, next) {
  try {
    const skills = await getAllSkills();
    return successResponse(res, skills, 'Skills retrieved.');
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllSkillsCtrl };

