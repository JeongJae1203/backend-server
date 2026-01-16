const express = require('express')
    , router = express.Router()
    , db = require('../config/db')
    , conn = db.init();

router.get('/', async (req, res) => {
  try {
    const [rows, fields] = await conn.query('SELECT * FROM test_board_tb');
    res.status(200).json(rows);
  } catch (error) {
    console.error('데이터를 가져오는 중 오류 발생:', error);

    res.status(500).send('서버 오류');
  }
});

router.post('/insert', async (req, res) => {
  // 데이터 추출
  const { board_id, board_title, board_content } = req.body;

  // 유효성 검사
  if (!board_title || !board_content) {
    return res.status(400).json({
      message : '제목 또는 내용을 입력해주세요.'
    });
  }

  try {
    // INSERT Query 문 작성
    const sql = `
      INSERT INTO test_board_tb (board_title, board_content, create_dt)  VALUES (?, ?, NOW())
    `;

    // connection pool 사용해 쿼리 실행
    const [result] = await conn.query(sql, [board_title, board_content]);

    // 성공 응답 전송
    res.status(201).json({
      message : '데이터가 성공적으로 추가되었습니다.',
      insertId : result.board_id,
      receiveData : { board_title, board_content }
    });
  } catch (error) {
    console.error('데이터를 가져오는 중 오류 발생:', error);

    res.status(500).send('서버 오류');
  }
});

module.exports = router;