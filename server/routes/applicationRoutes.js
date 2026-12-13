const express = require('express');
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.route('/')
  .get(getApplications)
  .post(createApplication);

router.route('/:id')
  .get(validateObjectId, getApplicationById)
  .put(validateObjectId, updateApplication)
  .delete(validateObjectId, deleteApplication);

module.exports = router;
