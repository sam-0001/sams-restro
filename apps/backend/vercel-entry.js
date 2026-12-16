// Entrypoint wrapper present at repo checkout so Vercel Services validates it
// before the build step, then traces compiled JS (avoids decorated-TS tracing bug).
module.exports = require('./dist/src/main.js');
