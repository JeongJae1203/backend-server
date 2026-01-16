const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET
    , JWT_EXPIERS_IN = process.env.JWT_EXPIERS_IN || '7d';

// JWT_SECRET 검증
if (!JWT_SECRET) {
  console.error('⚠️ JWT_SECRET이 설정되지 않았습니다!');
  throw new Error('JWT_SECRET environment variable is required');
}

/**
 * Token 생성
 * 
 * @param {*} user 
 * @returns 
 */
const generateToken = (user) => {
  return jwt.sign({
      id: user._id,
      email: user.email,
      nickname: user.nickname,
      isAdmin: user.isAdmin
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIERS_IN }
  )
}

module.exports = generateToken;