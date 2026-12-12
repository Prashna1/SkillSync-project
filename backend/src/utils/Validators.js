
// Validate email address
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate password
const validatePassword = (password) => {
    return password && password.length >= 8;
};

// Validate student name
const validateName = (name) => {
    return name && name.trim().length >= 2;
};

module.exports = {
    validateEmail,
    validatePassword,
    validateName
};
