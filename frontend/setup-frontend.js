const fs = require('fs');
const path = require('path');

const directories = [
  'src/components/common',
  'src/components/customer',
  'src/components/clerk',
  'src/components/admin',
  'src/components/manager',
  'src/pages/auth',
  'src/pages/customer',
  'src/pages/clerk',
  'src/pages/admin',
  'src/pages/manager',
  'src/pages/error',
  'src/layouts',
  'src/hooks',
  'src/utils',
  'src/services',
  'src/store',
  'src/theme',
  'src/routes',
  'src/test',
];

// Create directories
directories.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✓ Created ${dir}`);
  }
});

console.log('\n✅ Frontend structure created successfully!');
console.log('\nNext steps:');
console.log('1. Core files have been set up');
console.log('2. Run: npm run dev');
console.log('3. Open http://localhost:3000');
