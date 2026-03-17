const crypto = require('crypto');

const generateUserId = (prefix = 'MPCI') => {
  const year = new Date().getFullYear();
  const random = crypto.randomInt(10000, 99999);
  return `${prefix}${year}${random}`;
};

const generatePassword = (length = 12) => {
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghjkmnpqrstuvwxyz';
  const numbers = '23456789';
  const special = '@#$%&*!';
  const allChars = uppercase + lowercase + numbers + special;

  let password = '';
  password += uppercase[crypto.randomInt(uppercase.length)];
  password += lowercase[crypto.randomInt(lowercase.length)];
  password += numbers[crypto.randomInt(numbers.length)];
  password += special[crypto.randomInt(special.length)];

  for (let i = 4; i < length; i++) {
    password += allChars[crypto.randomInt(allChars.length)];
  }

  return password
    .split('')
    .sort(() => crypto.randomInt(3) - 1)
    .join('');
};

module.exports = { generateUserId, generatePassword };
