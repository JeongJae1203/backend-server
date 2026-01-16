const db = require('../config/db');
const conn = db.init();
const mongoose = require('mongoose');

const bakeryModel = {
  /**
   * 빵집 목록 조회
   * 
   * @param {*} limit   한 페이지에 보여지는 게시글 수
   * @param {*} offset  시작 인덱스
   * @returns { Array } 게시글 목록
   */
  getBakeries: async (limit = 0, offset = 0) => {
    const sql = `
      SELECT *
        FROM dbm_bakeries
      LIMIT ?
      OFFSET ?
    `;

    const [rows] = await conn.query(sql, [limit, offset]);

    return rows;
  },
  /**
   * 빵집 목록 총 개수 조회
   * 
   * @returns { number } 빵집 총 개수
   */
  getTotalBakeriesCount: async () => {
    const sql = `
      SELECT COUNT(*)
        FROM dbm_bakeries
    `

    const [rows] = await conn.query(sql);

    return rows[0].count;
  }
}

/**
 * MongoDB bakery 스키마 생성
 */
const bakerySchema = new mongoose.Schema({
  name: { type: String, required: [true, '가게 이름은 필수입니다.'] },
  category: { type: [String], required: [true, '카테고리는 필수입니다.'] },
  menu: { type: String, required: true },
  address: { type: String, required: [true, '주소는 필수입니다.'] },
  phone: { type: String, required: false },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  image: { type: String, required: false, default: '' }
}, {
  // createdAt, updateAt 자동 생성
  timestamps: true
});

const Bakery = mongoose.model('Bakery', bakerySchema);

module.exports = { bakeryModel, Bakery };