const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 8080;
const ip = '0.0.0.0'; // Listen on all interfaces

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
};

http.createServer(function (request, response) {
    let filePath = '.' + request.url;
    if (filePath === './' || filePath === '.') {
        filePath = './index.html';
    }

    // Prevent directory traversal
    const safePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');

    // Check if it's a directory
    if (fs.existsSync(safePath) && fs.lstatSync(safePath).isDirectory()) {
        // Check if index.html exists in directory
        if (fs.existsSync(path.join(safePath, 'index.html'))) {
            filePath = path.join(safePath, 'index.html');
        }
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, function (error, content) {
        if (error) {
            if (error.code == 'ENOENT') {
                response.writeHead(404, { 'Content-Type': 'text/plain' });
                response.end('404 Not Found');
            }
            else {
                response.writeHead(500);
                response.end('Error: ' + error.code);
            }
        }
        else {
            response.writeHead(200, { 'Content-Type': contentType });
            response.end(content, 'utf-8');
        }
    });

}).listen(port, ip);

console.log(`Server running at http://${ip}:${port}/`);
