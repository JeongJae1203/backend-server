const fs = require('fs')
    , path = require('path')
    , bcrypt = require('bcryptjs')
    , { Bakery } = require('../models/bakeryModel')
    , User = require('../models/User');

async function seedBakeryData() {
  try {
    // ──────────────── 📁 User JSON Seed ────────────────
    const userFilePath = path.join(__dirname, '../../data/user.json');
    if (fs.existsSync(userFilePath)) {
      console.log('📂 user.json 파일을 찾았습니다!')

      const userRaw = fs.readFileSync(userFilePath, 'utf-8')
          , userData = JSON.parse(userRaw);

      for (const user of userData) {
        const exists = await User.findOne({ email: user.email });
        if (exists) {
          console.log(`⚠️ 해당 유저는 이미 존재합니다 .. ${user.email} :: Skip`)
          continue;
        }

        const hashedPw = await bcrypt.hash(user.password, 10);
        await User.create({ ...user, password: hashedPw })

        console.log(`✅ User 생성 완료 : ${user.email}`)
      }
    } else {
      console.info('user.json 파일을 찾을 수 없습니다. 유저 시드를 건너 뜁니다.')
    }

    // ──────────────── 🍞 Bakery JSON Seed ────────────────
    const count = await Bakery.countDocuments();
  
    if (count > 0) {
      console.info('빵집 데이터가 이미 존재합니다. 데이터 추가를 건너 뜁니다.')
      return;
    }
  
    const filePath = path.join(__dirname, '../../data/bakery_mongo.json');
    const raw = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(raw);
  
    // 배열인지 객체인지 확인
    let rows;
    if (Array.isArray(json)) {
      // 배열 형태인 경우
      rows = json;
      console.log(`✅ Found ${rows.length} rows (array format)`);
    } else {
      // 객체 형태인 경우 (시트 형태)
      const sheetName = Object.keys(json)[0];
      rows = json[sheetName];
      
      if (!Array.isArray(rows)) {
        rows = Object.values(rows);
      }
      console.log(`✅ Found ${rows.length} rows in sheet "${sheetName}"`);
    }
  
    // 실제 JSON 구조에 맞게 매핑
    const docs = rows.map((row) => {
      // 디버깅을 위해 첫 번째 row 출력
      if (rows.indexOf(row) === 0) {
        console.log('🔍 First row sample:', JSON.stringify(row, null, 2));
      }
      
      return {
        name: row.name || '',
        category: Array.isArray(row.category) ? row.category : [row.category || ''],
        menu: row.signatureMenu || row.menu || '',
        address: row.address || '',
        phone: row.phone || '',
        latitude: row.location?.lat || row.latitude || null,
        longitude: row.location?.lng || row.longitude || null,
        image: row.image || '',
      };
    }).filter(doc => doc.name);  // name이 있는 것만 필터링
  
    if (!docs.length) {
      console.log('⚠️ No bakery data found in JSON');
      console.log('🔍 Debug: rows.length =', rows.length);
      if (rows.length > 0) {
        console.log('🔍 Debug: First row =', JSON.stringify(rows[0], null, 2));
      }
      return;
    }
    await Bakery.insertMany(docs);
    console.log(`✅ Inserted ${docs.length} bakeries into MongoDB`);

    process.exit(0);
  } catch (error) {
    console.error('❌ 데이터 삽입 실패:', error);
    process.exit(1);
  }
}

module.exports = seedBakeryData;