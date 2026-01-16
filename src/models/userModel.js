const db = require('../config/db');
const conn = db.init();

/**
 * User Model
 * 데이터베이스와 직접 상호작용하는 레이어
 * 비즈니스 로직 처리
 */
const userModel = {
  /**
   * 이름으로 사용자 조회
   * @param {string} name - 사용자 이름
   * @returns {Object} 사용자 정보
   */
  getUserByName: async (name) => {
    const sql = `
      SELECT * FROM jjlog_users WHERE eng_name = ?
    `;
    const [rows] = await conn.query(sql, [name]);
    return rows[0];
  }
}

module.exports = userModel;