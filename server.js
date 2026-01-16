// dotenv : 환경 변수 파일 읽어들일 때 필요
const http = require('http')
    , dotenv = require('dotenv').config() 
    , express = require('express')
    , db = require('./src/config/db')
    , app = express()
    , conn = db.init()
    , server = http.createServer(app)
    , port = process.env.PORT || 4000;

const path = require('path');
const fs = require('fs');

/**
 * MongoDB 관련
 */
const { connectDB } = require('./src/config/db.js')
    , seedBakeryData = require('./src/loaders/seedBakeryData');

const testRouter = require('./src/routes/test')
    , weatherRouter = require('./src/routes/weather')
    , authRouter = require('./src/routes/auth')
    , boardRouter = require('./src/routes/board')
    , userRouter = require('./src/routes/user')
    , bakeryRouter = require('./src/routes/bakery')
const authRoutes = require('./src/routes/authRoutes')
const userRoutes = require('./src/routes/userRoutes')

const cors = require('cors');

// 만약, public/images 폴더가 없으면 생성
const uploadsDir = path.join(__dirname, 'public/images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// app.set('trust proxy', 1);

// 모든 도메인에서의 요청 허용 시, 아래와 같이 사용
app.use(cors());
app.use(express.json());  // JSON 요청 본문 파싱하기 위한 미들웨어 추가
app.use(express.urlencoded({ extended: true })); // JSON 및 URL-encoded 요청 본문을 파싱하기 위한 미들웨어
app.use(express.static(path.join(__dirname, 'public'))); // 정적 파일 제공을 위한 미들웨어 추가

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))  // uploads

// 라우터 테스트
app.get('/', (req, res) => {
  res.send('루트임');
});

app.use('/test', testRouter);
app.use('/weather', weatherRouter);
app.use('/auth', authRouter);
app.use('/board', boardRouter);
app.use('/user', userRouter);

app.use('/api/bakeries', bakeryRouter);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

/**
 * startServer
 * 
 * @description 서버 실행
 */
async function startServer() {
  await connectDB();
  await seedBakeryData(); 

  // Server
  server.listen(port, () => {
    console.log(`Listening on Port ${port}`);
  });
}

startServer();