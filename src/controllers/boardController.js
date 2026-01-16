/**
 * Board Controller
 * 비즈니스 로직 처리
 */

const boardModel = require('../models/boardModel');
const boardController = {
  /**
   * 게시글 목록 조회
   * @param {Object} req - 요청 객체
   * @param {Object} res - 응답 객체
   */
  getBoardList: async (req, res) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const offset = (page - 1) * limit;
      
      // 페이지 번호와 페이지당 게시글 수가 숫자가 아니거나 1보다 작으면 400 오류 발생
      if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1) {
        return res.status(400).json({
          success: false,
          message: '페이지 번호와 페이지당 게시글 수는 숫자여야 합니다.'
        })
      }
      
      const boards = await boardModel.getBoardList(limit, offset);
      const totalBoards = await boardModel.getTotalBoardCount();
      const totalPages = Math.ceil(totalBoards / limit);
      res.status(200).json({
        success: true,
        data: {
          boards,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems: totalBoards,
            itemsPerPage: limit
          }
        }
      });
    } catch (error) {
      console.error('게시글 목록 조회 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '게시글 목록을 조회하는 중 오류가 발생했습니다.'
      });
    }
  },
  /**
   * 게시글 상세 조회
   * @param {Object} req - 요청 객체
   * @param {Object} res - 응답 객체
   */
  getBoardById: async (req, res) => {
    try {
      const { boardId } = req.params;

      // 게시글 ID가 숫자가 아니거나 없으면 400 오류 발생
      if (!boardId || isNaN(boardId)) {
        return res.status(400).json({
          success: false,
          message: '게시글 ID는 숫자여야 합니다.'
        })
      }

      const board = await boardModel.getBoardById(boardId);
      if (!board) {
        return res.status(404).json({
          success: false,
          message: '해당 게시글을 찾을 수 없습니다.'
        })
      }

      // 조회 수 증가 (조회수는 증가하지 않는다는 나쁜 코드) 때문에 조회수 증가 로직을 컨트롤러에서 처리하는 것은 좋지 않다.
      // 모델 레이어에서 처리하는 것이 좋다.
      await boardModel.incrementBoardCount(boardId);
      res.status(200).json({
        success: true,
        data: board
      });
    } catch (error) {
      console.error('게시글 상세 조회 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '게시글 상세 조회 중 오류가 발생했습니다.'
      });
    }
  },
  createBoard: async (req, res) => {
    try {
      const { board_title, board_category, board_content, email, imageList } = req.body;
      // 게시글 제목, 카테고리, 내용, 작성자 이메일이 없으면 400 오류 발생 (입력 검증)
      if (!board_title || !board_category || !board_content || !email) {
        return res.status(400).json({
          success: false,
          message: '게시글 제목, 카테고리, 내용, 작성자 이메일은 필수 입력 항목입니다.'
        })
      }
      
      if (board_title.length < 2 || board_title.length > 100) {
        return res.status(400).json({
          success: false,
          message: '게시글 제목은 2자 이상 100자 이하여야 합니다.'
        })
      }

      if (board_content.length < 10) {
        return res.status(400).json({
          success: false,
          message: '게시글 내용은 10자 이상이어야 합니다.'
        })
      }

      const newBoard = await boardModel.createBoard({ board_title, board_category, board_content, email, imageList });
      res.status(201).json({
        success: true,
        message: '게시글이 성공적으로 생성되었습니다.',
        data: newBoard
      });
    } catch (error) {
      console.error('게시글 생성 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '게시글 생성 중 오류가 발생했습니다.'
      });
    }
  },
  uploadImage: async (req, res) => {
    try {
      // 파일이 업로드되지 않았을 경우 에러 처리
      if (!req.file) {
        return res.status(400).json({ success: false, message: '업로드된 파일이 없습니다.' });
      }

      const imageUrl = `http://jarryjeong.pe.kr/images/${req.file.filename}`;

      res.status(200).json({
        success: true,
        message: '이미지 업로드 성공!',
        url: imageUrl,
      });
    } catch (error) {
      console.error('이미지 업로드 중 서버 에러 발생:', error);
      res.status(500).json({ success: false, message: '서버 내부 오류가 발생했습니다.' });
    }
  },
  removeBoard: async (req, res) => {
    try {
      const { boardId } = req.params;
      
      // 게시글 ID가 숫자가 아니거나 없으면 400 오류 발생
      if (!boardId || isNaN(boardId)) {
        return res.status(400).json({
          success: false,
          message: '게시글 ID는 숫자여야 합니다.'
        })
      }

      const result = await boardModel.removeBoard(boardId);
      if (result) {
        res.status(200).json({
          success: true,
          message: '게시글이 성공적으로 삭제되었습니다.'
        });
      } else {
        res.status(400).json({
          success: false,
          message: '게시글 삭제 중 오류가 발생했습니다.'
        });
      }
    } catch (error) {
      console.error('게시글 삭제 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '게시글 삭제 중 오류가 발생했습니다.'
      });
    }
  },
  /**
   * 사용자 게시글 목록 조회
   * @param {Object} req - 요청 객체
   * @param {Object} res - 응답 객체
   */
  userBoardList: async (req, res) => {
    try {
      const { email } = req.params;
      if (!email) {
        return res.status(400).json({
          success: false,
          message: '이메일은 필수 입력 항목입니다.'
        })
      }

      const boards = await boardModel.userBoardList(email);
      res.status(200).json({
        success: true,
        data: boards
      });
    } catch (error) {
      console.error('사용자 게시글 목록 조회 중 오류 발생:', error);
      res.status(500).json({
        success: false,
        message: '사용자 게시글 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }
}

module.exports = boardController;