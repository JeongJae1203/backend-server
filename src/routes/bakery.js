const express = require('express')
    , router = express.Router()
const multer = require('multer')
    , path = require('path')
const { getBakeries, createBakery, updateBakery, deleteBakery, bakeryController, getDetailBakery, getRemoveBakeryHistory } = require('../controllers/bakeryController')

// Multer 설정
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const suffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, suffix + path.extname(file.originalname))
  }
})

const upload = multer({ storage: storage })

/**
 * @route   GET /bakery
 * @desc    빵집 목록 조회 (페이지네이션)
 * @query   page, limit
 * @access  Public
 */
// router.get('/', bakeryController.getBakeries);

/**
 * 빵집 전체 조회
 * 
 * GET /api/bakeries
 */
router.get('/', getBakeries);

/**
 * 빵집 상세 조회
 * 
 * GET /api/bakeries/:id
 */
router.get('/:id', getDetailBakery);

/**
 * 빵집 추가
 * 
 * POST /api/bakeries/add
 */
router.post('/add', upload.single('image'), createBakery);

/**
 * 빵집 수정
 * 
 * PUT /api/bakeries/update/:id
 */
router.put('/update/:id', upload.single('image'), updateBakery);

/**
 * 빵집 삭제
 * 
 * DELETE /api/bakeries/delete/:id
 */
router.delete('/delete/:id', deleteBakery);

/**
 * 빵집 삭제 이력 조회
 * 
 * GET /api/bakeries/remove/history
 */
router.get('/remove/history', getRemoveBakeryHistory);

module.exports = router;