const mongoose = require('mongoose');
const bcrpyt = require('bcryptjs');

/**
 * User 스키마 생성
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  email: {
    type: String,
    trim: true,
    unique: 1,
    required: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
  nickname: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  phone: {
    type: String,
    unique: true,
    sparse: true,
    required: false,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true
});


/**
 * 비밀번호 hash
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const saltRounds = 10;
    const hash = await bcrpyt.hash(this.password, saltRounds);

    this.password = hash;
    next;
  } catch (error) {
    console.error('에러 발생 : ', error);
  }
});

/**
 * 비밀번호 비교 메서드
 * 
 * @param {*} plainPassword 
 * @returns 
 */
userSchema.methods.comparePassword = async function (plainPassword) {
  return bcrpyt.compare(plainPassword, this.password);
}

const User = mongoose.model('User', userSchema);

module.exports = User;