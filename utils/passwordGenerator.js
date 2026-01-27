const crypto = require('crypto');

const generatePassword = (length = 12) => {
    // Character sets to ensure complexity
    const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Removed 'I' and 'O' to avoid confusion with 1 and 0
    const lowercase = 'abcdefghijkmnopqrstuvwxyz'; // Removed 'l' to avoid confusion with 1
    const numbers = '23456789'; // Removed 1 and 0

    const allChars = uppercase + lowercase + numbers;
    
    // Ensure the password contains at least one of each type for true professionalism
    let password = '';
    password += uppercase[crypto.randomInt(0, uppercase.length)];
    password += lowercase[crypto.randomInt(0, lowercase.length)];
    password += numbers[crypto.randomInt(0, numbers.length)];

    // Fill the rest of the length with random characters
    for (let i = password.length; i < length; i++) {
        const randomIndex = crypto.randomInt(0, allChars.length);
        password += allChars[randomIndex];
    }

    // Shuffle the string so the "guaranteed" characters aren't always at the start
    return password.split('').sort(() => 0.5 - Math.random()).join('');
};

module.exports = generatePassword;