const express = require('express')
const { register, login } = require('../controllers/authController')

const router = express.Router()

/**
 * 회원가입
 * 
 * @method POST
 * @URL    /api/auth/join
 */
router.post('/join', register)

/**
 * 로그인
 * 
 * @method POST
 * @URL    /api/auth/login
 */
router.post('/login', login)

module.exports = router;