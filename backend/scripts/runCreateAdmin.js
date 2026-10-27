#!/usr/bin/env node

import createDefaultAdmin from './createAdmin.js';

console.log('🚀 Creating default admin user...\n');

createDefaultAdmin()
  .then(() => {
    console.log('\n✨ Admin creation script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Admin creation failed:', error);
    process.exit(1);
  });
