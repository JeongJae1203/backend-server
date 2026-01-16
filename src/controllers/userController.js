const userModel = require('../models/userModel')
const User = require('../models/User')
const userController = {
  /**
   * 이름으로 사용자 조회
   * @param {Object} req - 요청 객체
   * @param {Object} res - 응답 객체
   */
  getUserByName: async (req, res) => {
    try {   
      const { name } = req.params;
      const user = await userModel.getUserByName(name);
      res.status(200).json({
        success: true,
        message: '사용자 조회 성공',
        data: user
      });
    } catch (error) {
      console.error('사용자 조회 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '사용자 조회 중 오류가 발생했습니다.'
      });
    }
  }
}

/**
 * 사용자 목록 조회
 * 
 * @param {*} req 
 * @param {*} res 
 */
async function getUserList (req, res) {
  try {
    const user = await User.find();

    res.status(200).json(user)
  } catch (error) {
    console.error('사용자 목록 조회 실패 : ', error);
    res.status(500).json({
      message: '사용자 목록 조회에 실패했습니다.'
    })
  }
}

module.exports = {
  userController,
  getUserList
};