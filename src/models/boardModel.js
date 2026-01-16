/**
 * Board Model
 * 데이터베이스와 직접 상호작용하는 레이어
 * 비즈니스 로직 처리
 */

const db = require('../config/db');
const conn = db.init();
const multer = require('multer');

const boardModel = {
  /**
   * 게시글 목록 조회
   * @param {number} limit - 한 페이지에 보여지는 게시글 수
   * @param {number} offset - 시작 인덱스
   * @returns {Array} 게시글 목록
   */
  getBoardList: async (limit = 10, offset = 0) => {
    const sql = `
      SELECT board_id
            , board_title
            , board_category
            , board_content
            , board_count
            , board_favorite
            , board.created_at
            , board.email
            , board.image
            , users.name
        FROM jjlog_board board
  INNER JOIN jjlog_users users
          ON board.email = users.email
      WHERE board.board_status = 'SERVICE'
    ORDER BY board.created_at ASC
      LIMIT ?
      OFFSET ?
    `;
    const [rows] = await conn.query(sql, [limit, offset]);
    return rows;
  },
  /**
   * 게시글 총 개수 조회
   * @returns {number} 게시글 총 개수
   */
  getTotalBoardCount: async () => {
    const sql = `
      SELECT COUNT(*) FROM jjlog_board
    `;
    const [rows] = await conn.query(sql);
    return rows[0].count;
  },
  /**
   * 게시글 상세 조회
   * 상세 조회 시 카운트 증가
   * @param {number} boardId - 게시글 ID
   * @returns {Object} 게시글 상세 정보
   */
  getBoardById: async (boardId) => {
    const sql = `
      SELECT board_id
            , board_title
            , board_category
            , board_content
            , board_count
            , board_favorite
            , board.created_at
            , board.email
            , board.image
            , users.name
        FROM jjlog_board board
  INNER JOIN jjlog_users users
          ON board.email = users.email
      WHERE board.board_id = ?
    `;
    const [rows] = await conn.query(sql, [boardId]);

    return rows.length > 0 ? rows[0] : null;
  },
  /**
   * 게시글 생성
   * @param {Object} board - 게시글 정보
   * @returns {Object} 게시글 생성 정보
   */
  createBoard: async (board) => {
    const { board_title, board_category, board_content, email, imageList } = board;
    const sql = `
      INSERT INTO jjlog_board (board_title, board_category, board_content, created_at, email, image)
      VALUES (?, ?, ?, NOW(), ?, ?)
    `;
    const [rows] = await conn.query(sql, [board_title, board_category, board_content, email, imageList]);
    return rows[0];
  },
  /**
   * 게시글 조회 수 증가
   * @param {number} boardId - 게시글 ID
   * @returns {boolean} 조회 수 증가 여부
   */
  incrementBoardCount: async (boardId) => {
    const sql = `
      UPDATE jjlog_board
      SET board_count = board_count + 1
      WHERE board_id = ?
    `;
    const [rows] = await conn.query(sql, [boardId]);
    return rows.affectedRows > 0;
  },
  removeBoard: async (boardId) => {
    const sql = `
      UPDATE jjlog_board
        SET board_status = 'DELETED'
          , removed_at = NOW()
      WHERE board_id = ?
        AND board_status = 'SERVICE'
    `;
    const [rows] = await conn.query(sql, [boardId]);
    return rows.affectedRows > 0;
  },
  updateBoard: async (boardId, board) => {
    const { board_title, board_category, board_content, imageList } = board;
    const sql = `
      UPDATE jjlog_board
      SET board_title = ?, board_category = ?, board_content = ?, image = ?
      WHERE board_id = ?
    `;
    const [rows] = await conn.query(sql, [board_title, board_category, board_content, imageList, boardId]);
    return rows.affectedRows > 0;
  },
  /**
   * 사용자 게시글 목록 조회
   * @param {*} email 
   * @returns 
   */
  userBoardList: async (email) => {
    const sql = `
      SELECT board.*
            , users.name
        FROM jjlog_board board
  INNER JOIN jjlog_users users
          ON board.email = users.email
      WHERE board.email = ?
    `;
    const [rows] = await conn.query(sql, [email]);
    return rows;
  }
};

module.exports = boardModel;