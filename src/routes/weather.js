const express = require('express')
    , router = express.Router()
    , db = require('../config/db')
    , conn = db.init();

/**
 * 날씨 API 호출
 */
router.post('/', async (req, res) => {
  const { lat, lon } = req.body;
  const weatherKey = process.env.WEATHER_KEY;

  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${weatherKey}&lang=kr&units=metric`);
    const data = await response.json();

    res.status(200).json(data);
  } catch (error) {
    console.error('데이터를 가져오는 중 오류 발생:', error);
    res.status(500).send('서버 오류');
  }
});


module.exports = router;