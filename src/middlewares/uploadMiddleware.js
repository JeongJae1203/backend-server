const multer = require('multer');
const path = require('path');

// Multer 저장소 설정을 정의합니다.
const storage = multer.diskStorage({
  // destination: 파일이 저장될 경로를 지정합니다.
  destination: (req, file, cb) => {
    cb(null, 'public/images/');
  },
  // filename: 저장될 파일의 이름을 지정합니다.
  filename: (req, file, cb) => {
    // 파일 이름이 중복되지 않도록 현재 시간과 랜덤 숫자를 조합하여 고유한 이름을 생성합니다.
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // 원본 파일의 확장자를 가져와 파일 이름에 추가합니다.
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Multer 미들웨어를 초기화하고 저장소 설정을 적용하여 export 합니다.
const upload = multer({ storage: storage });

module.exports = upload;