const User = require('../models/User');

// Creates default local development accounts when embedded MongoDB is used
const seedDevUsers = async () => {
  const devUsers = [
    {
      name: 'Rageetha',
      email: process.env.DEV_USER_EMAIL || 'rageetha2006@gmail.com',
      password: process.env.DEV_USER_PASSWORD || '1234567',
    },
    {
      name: 'Interviewer Demo',
      email: 'interviewer@codepad.dev',
      password: 'Password123',
    },
  ];

  for (const acc of devUsers) {
    const exists = await User.findOne({ email: acc.email });
    if (!exists) {
      await User.create(acc);
      console.log(`👤 Seeded dev account: ${acc.email}`);
    }
  }
};

module.exports = { seedDevUsers };
