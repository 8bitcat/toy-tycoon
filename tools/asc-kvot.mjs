// Apples timkvot (delas av alla spel): node tools/asc-kvot.mjs → user-hour-rem. Vänta med stora uppladdningar under 1 500.
import fs from 'fs'; import crypto from 'crypto';
const p8 = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8'), b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), n = Math.floor(Date.now() / 1000);
const d = b({ alg: 'ES256', kid: '94H7H2CY53', typ: 'JWT' }) + '.' + b({ iss: '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', iat: n - 60, exp: n + 300, aud: 'appstoreconnect-v1' });
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps?limit=1', { headers: { Authorization: 'Bearer ' + d + '.' + crypto.sign('sha256', Buffer.from(d), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url') } });
console.log(r.status, r.headers.get('x-rate-limit'));
