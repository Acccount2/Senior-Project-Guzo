import bcrypt from 'bcryptjs';

const hash = "$2b$12$6zAiLxDwPVDEkP035qXsmOH0yWQc/i4ZGQh3XAjIMnUCMLxAQjahC";
const password = "enu12345";

const isValid = await bcrypt.compare(password, hash);
console.log(isValid); // should be true
