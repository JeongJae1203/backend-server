const express = require('express')
    , router = express.Router()
    , db = require('../config/db')
    , conn = db.init();

//
const getUsers = async (limitCnt) => {
  if (isNaN(limitCnt) || limitCnt <= 0) {
    throw new Error('유효한 숫자가 아닙니다.');
  }

  const sql = 'SELECT * FROM test_tb LIMIT ?';
  const [rows] = await conn.query(sql, [limitCnt]);
  return rows;
}

// 1. '/v0/api' 경로 (기본값)
router.get('/v0/api', async (req, res) => {
  try {
    const rows = await getUsers(100); // 기본값 100으로 함수 호출
    res.json(rows);
  } catch (error) {
    console.error('기본 데이터를 가져오는 중 오류 발생:', error);
    res.status(500).send('서버 오류');
  }
});

// 2. '/v0/api/:count' 경로 (동적 값)
router.get('/v0/api/:count', async (req, res) => {
  try {
    const limitCnt = parseInt(req.params.count, 10);
    const rows = await getUsers(limitCnt);
    res.json(rows);
  } catch (error) {
    console.error('데이터를 가져오는 중 오류 발생:', error);
    if (error.message === '유효한 숫자가 아닙니다.') {
        return res.status(400).send('유효한 숫자를 입력해야 합니다.');
    }
    res
  }
});

module.exports = router;