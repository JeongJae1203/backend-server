const express = require('express')
    , router = express.Router()
    // , bcrypt = require('bcrypt')
    , bcrypt = require('bcryptjs')
    , jwt = require('jsonwebtoken')
    , db = require('../config/db')
    , conn = db.init();

// 회원가입
router.post('/regist', async (req, res) => {
  try {
    // 요청 받은 데이터 확인
    const { email, password, nickname, name, eng_name } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO jjlog_users (email, password, nickname, name, eng_name) VALUES (?, ?, ?, ?, ?)';
    const [result] = await conn.query(sql, [email, hashedPassword, nickname, name, eng_name]);

    res.status(200).json({ message: '회원가입 성공', result });
  } catch (error) {
    console.error('회원가입 중 오류 발생:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).send('이미 존재하는 이메일입니다.');
    } else {
      res.status(500).send('서버 오류');
    }
  }
});

// 로그인
// bcrpyt 해시 함수를 사용하여 비교 후 토큰 발급
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM jjlog_users WHERE email = ?';
    const [result] = await conn.query(sql, [email]);
    if (result.length === 0) {
      return res.status(400).send('존재하지 않는 이메일입니다.');
    }
    const user = result[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).send('비밀번호가 일치하지 않습니다.');
    }

    // JWT 토큰 발급
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'JWT_SECRET이 설정되지 않았습니다.' });
    }

    const token = jwt.sign(
      // 사용자 정보 포함하여 토큰 발급
      { 
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        name: user.name,
        eng_name: user.eng_name
      }, 
      process.env.JWT_SECRET, 
      { 
        expiresIn: '1d',
        issuer: 'portfolio-backend',
        audience: 'jjlog'
      }
    );

    res.status(200).json({ 
      message: '로그인 성공',
      token,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        name: user.name,
        eng_name: user.eng_name
      }
    });
  } catch (error) {
    console.error('로그인 중 오류 발생:', error);
    res.status(500).send('서버 오류');
  }
});

module.exports = router;