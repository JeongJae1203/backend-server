const express = require('express')
const { getUserList } = require('../controllers/userController')

const router = express.Router()

/**
 * 사용자 목록 조회
 * 
 * @method  GET
 */
router.get('/', getUserList);

module.exports = router;