const http = require('http');
const server = http.createServer((req, res) => res.end('ok'));
server.listen(4200, '0.0.0.0', () => {
    console.log('Successfully bound to port 4200 on 0.0.0.0');
    process.exit(0);
});
server.on('error', (err) => {
    console.error('Failed to bind 4200:', err.message);
    process.exit(1);
});
