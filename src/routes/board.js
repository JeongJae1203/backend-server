const express = require('express')
    , router = express.Router()
    , boardController = require('../controllers/boardController')
    , upload = require('../middlewares/uploadMiddleware');

/**
 * @route   GET /board
 * @desc    게시글 목록 조회 (페이지네이션)
 * @query   page, limit
 * @access  Public
 */
router.get('/', boardController.getBoardList);

/**
 * @route   GET /board/:boardId
 * @desc    게시글 상세 조회
 * @param   boardId
 * @access  Private
 */
router.get('/:boardId', boardController.getBoardById);

/**
 * @route   POST /board/create
 * @desc    게시글 생성
 * @body    board_title, board_category, board_content, email
 * @access  Private
 */
router.post('/create', boardController.createBoard);

/**
 * @route   POST /board/uploadImage
 * @desc    이미지 업로드
 * @body    image
 * @access  Private
 */
router.post('/uploadImage', upload.single('image'), boardController.uploadImage);

/**
 * @route   DELETE /board/remove/:boardId
 * @desc    게시글 삭제
 * @param   boardId
 * @access  Private
 */
router.delete('/remove/:boardId', boardController.removeBoard);

/**
 * @route   GET /board/userBoardList/:email
 * @desc    사용자 게시글 목록 조회
 * @param   email
 * @access  Private
 */
router.get('/userBoardList/:email', boardController.userBoardList);

module.exports = router;