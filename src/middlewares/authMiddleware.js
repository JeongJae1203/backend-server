const jwt = require('jsonwebtoken')
const User = require('../models/User')

const JWT_SECRET = process.env.JWT_SECRET

/**
 * 로그인한 유저만 접근 가능
 * 
 * @param {*} req 
 * @param {*} res 
 * @param {*} next 
 * @returns 
 */
async function auth (req, res, next) {
  const authHeader = req.headers.authorization;

  // header가 없는 경우
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: '인증 토큰이 필요합니다.'
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, JWT_SECRET)

    // DB에서 실제 유저 조회 (토큰 발급 후 유저 삭제 될 가능성이 있기 때문에)
    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      return res.status(401).json({
        message: '유효하지 않은 토큰입니다.'
      })
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('auth middleware error : ', error.message);

    return res.status(401).json({
      message: '토큰 인증에 실패하였습니다.'
    })
  }
}

async function admin (req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: '인증 정보가 없습니다.'
    })
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({
      message: '관리자 권한이 필요합니다.'
    })
  }

  next();
}

module.exports = {
  auth,
  admin
}