import fs from 'fs';
console.log("--- Dashboard.tsx ---");
console.log(fs.readFileSync('client/src/pages/Dashboard.tsx', 'utf8').substring(0, 1000));
console.log("--- WorkPackages.tsx ---");
console.log(fs.readFileSync('client/src/pages/WorkPackages.tsx', 'utf8').substring(0, 1000));
