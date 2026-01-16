const express = require('express')
    , router = express.Router()
    , { userController } = require('../controllers/userController');

/**
 * @route   GET /user/:name
 * @desc    이름으로 사용자 조회
 * @param   name
 * @access  Private
 */
router.get('/:name', userController.getUserByName);

module.exports = router;