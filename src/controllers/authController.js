const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

/**
 * 회원가입
 * 
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function register (req, res) {
  try {
    const { name, email, password, nickname, isAdmin = false } = req.body;

    // 이메일 중복 체크
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: '이미 사용 중인 이메일입니다.'
      })
    }

    // 닉네임 중복 체크
    const existNickname = await User.findOne({ nickname });
    if (existNickname) {
      return res.status(400).json({
        message: '이미 사용 중인 닉네임입니다.'
      })
    }

    const user = await User.create({
      name,
      email,
      password,
      nickname,
      isAdmin
    })

    const token = generateToken(user)

    res.status(201).json({
      message: '회원가입 완료',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        nickname: user.nickname,
        isAdmin: user.isAdmin
      }
    })
  } catch (error) {
    console.error('회원가입 에러 : ', error.message)
    res.status(500).json({
      message: '회원가입 중 오류가 발생했습니다.'
    })
  }
}


/**
 * 로그인
 * 
 * @param {*} req 
 * @param {*} res 
 */
async function login (req, res) {
  try {
    const { email, password } = req.body

    // 이메일로 찾기
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({
        message: '존재하지 않는 이메일입니다.'
      })
    }

    // 비밀번호 확인
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({
        message: '비밀번호가 일치하지 않습니다.'
      })
    }

    // generateToken 함수 확인
    if (typeof generateToken !== 'function') {
      console.error('generateToken is not a function:', typeof generateToken);
      
      return res.status(500).json({
        message: '토큰 생성 함수를 찾을 수 없습니다.'
      })
    }

    // JWT_SECRET 확인
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set');
      
      return res.status(500).json({
        message: '서버 설정 오류가 발생했습니다.'
      })
    }

    // 사용자 필수 필드 확인
    if (!user._id || !user.email || !user.nickname) {
      console.error('User missing required fields:', {
        _id: user._id,
        email: user.email,
        nickname: user.nickname
      });
      
      return res.status(500).json({
        message: '사용자 정보가 올바르지 않습니다.'
      })
    }

    // 토큰 생성
    let token;
    try {
      token = generateToken(user);

      if (!token) {
        throw new Error('Token generation returned null/undefined');
      }
    } catch (tokenError) {
      console.error('Token generation error:', tokenError.message);
      console.error('User data:', {
        _id: user._id,
        email: user.email,
        nickname: user.nickname,
        isAdmin: user.isAdmin
      });
      
      return res.status(500).json({
        message: '토큰 생성 중 오류가 발생했습니다.',
        error: process.env.NODE_ENV === 'development' ? tokenError.message : undefined
      })
    }

    res.status(200).json({
      message: '로그인 성공',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        nickname: user.nickname,
        phone: user.phone,
        isAdmin: user.isAdmin
      }
    })
  } catch (error) {
    console.error('로그인 에러 : ', error.message)
    res.status(500).json({
      message: '로그인 중 오류가 발생했습니다.'
    })
  }
}


module.exports = {
  register,
  login
}