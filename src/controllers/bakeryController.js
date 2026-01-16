const { bakeryModel, Bakery } = require('../models/bakeryModel')
    , DeletedBakery = require('../models/DeleteBakery');
    
const bakeryController = {
  /**
   * 빵집 목록 조회
   * 
   * @param {*} req   요청 객체
   * @param {*} res   응답 객체
   * @returns 
   */
  getBakeries: async (req, res) => {
    try {
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 200;
      const offset = (page - 1) * limit;
      
      // 페이지 번호와 페이지당 게시글 수가 숫자가 아니거나 1보다 작으면 400 오류 발생
      if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1) {
        return res.status(400).json({
          success: false,
          message: '페이지 번호와 페이지당 목록 수는 숫자여야 합니다.'
        })
      }

      const bakeries = await bakeryModel.getBakeries(limit, offset);
      const totalBakeries = await bakeryModel.getTotalBakeriesCount();
      const totalPages = Math.ceil(totalBakeries / limit);

      res.status(200).json({
        success: true,
        data: {
          bakeries,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems: totalBakeries,
            itemsPerPage: limit
          }
        }
      })
    } catch (error) {
      console.error('목록 조회 중 오류 발생 : ', error);
      
      res.status(500).json({
        success: false,
        message: '빵집 목록을 조회하는 중 오류가 발생했습니다.'
      })
    }
  }
}

/**
 * 빵집 전체 조회
 * 
 * @method    GET
 * @param {*} req 
 * @param {*} res 
 */
async function getBakeries(req, res) {
  try {
    const { district, keyword } = req.query;
    const filter = {};

    // 주소에 구 이름이 들어있다고 가정하고 filter
    if (district && district !== 'all') {
      filter.address = { $regex: district, $options: 'i' };
    }

    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' };
    }

    const bakeries = await Bakery.find(filter).sort({ name: 1 });

    // 접근 가능한 URL로 이미지 변환
    const baseUrl = `${req.protocol}://${req.get('host')}` || '';
    const result = bakeries.map((bakery) => {
      const obj = bakery.toObject()

      if (obj.image) {
        const normalized = obj.image.startsWith('/') ? obj.image : `/${obj.image}`
        obj.imageUrl = `${baseUrl}${normalized}`  // 프론트에서 바로 사용
      } else {
        obj.imageUrl = ''
      }
      return obj;
    })

    res.json(result);
  } catch (error) {
    console.error('빵집 목록을 불러오는데 실패하였습니다. ', error.message);
    res.status(500).json({
      message: 'Failed to fetch bakeries'
    })
  }
}

/**
 * 빵집 상세 조회
 * 
 * @method    GET
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function getDetailBakery(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: '빵집 ID가 존재하지 않습니다.'
      })
    }

    // ID로 찾기
    const bakery = await Bakery.findById(id);

    if (!bakery) {
      return res.status(404).json({
        message: '해당 빵집을 찾을 수 없습니다.'
      })
    }
    return res.status(200).json(bakery);
  } catch (error) {
    console.error('빵집 상세 조회에 실패했습니다. ', error.message);
    res.status(500).json({
      message: 'Failed to fetch baKery information'
    })
  }
}

/**
 * 빵집 삭제 이력 조회
 * 
 * @method    GET
 * @param {*} req 
 * @param {*} res 
 */
async function getRemoveBakeryHistory (req, res) {
  try {
    const { keyword } = req.query;
    const filter = {};

    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' };
    }

    const bakery = await DeletedBakery.find(filter).sort({ name: 1 });
    res.status(200).json(bakery);
  } catch (error) {
    console.error('빵집 삭제 이력 조회에 실패했습니다. ', error)
    res.status(500).json({
      message: 'Failed to fetch Remove History'
    })
  }
}


/**
 * 새로운 빵집 등록
 * 
 * @method    POST
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function createBakery(req, res) {
  try {
    const { name, category, menu, address, phone, latitude, longitude } = req.body;

    if (!name || !address || !category || !menu) {
      return res.status(400).json({
        message: '이름, 카테고리, 메뉴, 주소는 필수입니다.'
      })
    }

    const bakery = new Bakery({
      name,
      category,
      menu,
      address,
      phone,
      latitude,
      longitude,
      image: req.file ? `/${req.file.path.replace(/\\/g, '/')}` : ''
    });

    // mongoDB에서 저장
    const saved = await bakery.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error('빵집 추가 에러 : ', error);
    res.status(500).json({
      message: '새 빵집을 추가하지 못했습니다.'
    })
  }
}

/**
 * 빵집 수정
 * 
 * @method    PUT
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function updateBakery(req, res) {
  try {
    const { id } = req.params;
    const { name, category, menu, address, phone, latitude, longitude } = req.body;

    // 값이 들어온 것만 업데이트
    const updateData = {
      ...(name !== undefined && { name }),
      ...(category !== undefined && { category }),
      ...(menu !== undefined && { menu }),
      ...(address !== undefined && { address }),
      ...(phone !== undefined && { phone }),
      ...(latitude !== undefined && { latitude }),
      ...(longitude !== undefined && { longitude }),
    }

    const updated = await Bakery.findByIdAndUpdate(id, updateData, {
      new: true,            // 수정된 문서 반환
      runValidators: true   // 스키마 validation 적용
    });

    if (!updated) {
      return res.status(404).json({
        message: '빵집을 찾을 수 없습니다.'
      })
    }
    res.json(updated);
  } catch (error) {
    console.error('update bakery error :: ', error);
    res.status(500).json({
      message: '빵집 수정 작업이 실패했습니다.'
    })
  }
}

/**
 * 빵집 삭제
 * 
 * @method    DELETE
 * @param {*} req 
 * @param {*} res 
 * @returns 
 */
async function deleteBakery(req, res) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // 원본 문서 찾기
    const bakery = await Bakery.findById(id);
    if (!bakery) {
      return res.status(404).json({
        messsage: '빵집을 찾을 수 없습니다.'
      })
    }

    // 삭제 이력용 스키마에 저장
    await DeletedBakery.create({
      originalId: bakery._id,
      name: bakery.name,
      category: bakery.category,
      menu: bakery.menu,
      address: bakery.address,
      phone: bakery.phone,
      latitude: bakery.latitude,
      longitude: bakery.longitude,
      deletedReason: reason || '',
    })

    // 원본 스키마에서 삭제
    await Bakery.deleteOne({ _id: id });

    return res.status(204).send();
  } catch (error) {
    console.error('delete bakery error : ', error);
    return res.status(500).json({
      message: '빵집 삭제 작업이 실패했습니다.'
    })
  }
}

module.exports = {
  bakeryController,
  getBakeries,
  createBakery,
  updateBakery,
  deleteBakery,
  getDetailBakery,
  getRemoveBakeryHistory
};