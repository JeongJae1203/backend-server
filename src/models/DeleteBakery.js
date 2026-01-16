const mongoose = require('mongoose');

/**
 * 빵집 삭제 이력용 스키마
 */
const deletedBakerySchema = new mongoose.Schema({
  originalId: { 
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  // 원본 필드들 백업
  name: String,
  category: [String],
  menu: String,
  address: String,
  phone: String,
  latitude: Number,
  longitude: Number,
  // 삭제 정보
  deletedAt: { type: Date, default: Date.now },
  deletedReason: String,
}, {
  // createdAt, updatedAt (아카이브 문서 기준)
  timestamps: true
})

const DeletedBakery = mongoose.model('DeletedBakery', deletedBakerySchema);

module.exports = DeletedBakery;