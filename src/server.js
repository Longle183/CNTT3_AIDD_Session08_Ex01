const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { URL } = require('node:url');

const { createExpenseStore, ValidationError } = require('./db');

const MAX_BODY_BYTES = 1024 * 64;

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function resolvePublicDir(customDir) {
  if (customDir) {
    return customDir;
  }
  const distDir = path.join(process.cwd(), 'dist', 'public');
  if (fs.existsSync(distDir)) {
    return distDir;
  }
  return path.join(__dirname, 'public');
}

function serveStaticFile(res, publicDir, pathname) {
  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolvedRoot = path.resolve(publicDir);
  const targetPath = path.resolve(resolvedRoot, relativePath);

  if (!targetPath.startsWith(resolvedRoot + path.sep) && targetPath !== resolvedRoot) {
    return false;
  }
  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    return false;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(targetPath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': content.length,
  });
  res.end(content);
  return true;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new ValidationError('Dữ liệu gửi lên quá lớn.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed);
      } catch {
        reject(new ValidationError('Dữ liệu JSON không hợp lệ.'));
      }
    });

    req.on('error', reject);
  });
}

function createAppServer(options = {}) {
  const dbPath = options.dbPath || process.env.DB_PATH || path.join(process.cwd(), 'data', 'app.sqlite');
  const publicDir = resolvePublicDir(options.publicDir);
  const store = createExpenseStore(dbPath);

  const server = http.createServer(async (req, res) => {
    try {
      const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = requestUrl.pathname;

      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, timestamp: new Date().toISOString() });
      }

      if (req.method === 'GET' && pathname === '/api/expenses') {
        const category = requestUrl.searchParams.get('category') || '';
        const data = store.listExpenses(category);
        return sendJson(res, 200, data);
      }

      if (req.method === 'POST' && pathname === '/api/expenses') {
        const body = await readJsonBody(req);
        const created = store.createExpense(body);
        return sendJson(res, 201, created);
      }

      const deleteMatch = pathname.match(/^\/api\/expenses\/(\d+)$/);
      if (req.method === 'DELETE' && deleteMatch) {
        const deleted = store.deleteExpense(Number(deleteMatch[1]));
        if (!deleted) {
          return sendJson(res, 404, { error: 'Không tìm thấy khoản chi cần xóa.' });
        }
        return sendJson(res, 200, { deleted: true });
      }

      if (req.method === 'GET' && !pathname.startsWith('/api/')) {
        if (serveStaticFile(res, publicDir, pathname)) {
          return;
        }
      }

      return sendJson(res, 404, { error: 'Không tìm thấy đường dẫn yêu cầu.' });
    } catch (error) {
      if (error instanceof ValidationError) {
        return sendJson(res, 400, { error: error.message });
      }
      return sendJson(res, 500, { error: 'Lỗi máy chủ nội bộ.' });
    }
  });

  function close() {
    return new Promise((resolve, reject) => {
      if (!server.listening) {
        store.close();
        resolve();
        return;
      }
      server.close((err) => {
        store.close();
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  return { server, store, close };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  const app = createAppServer();
  app.server.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port}`);
  });
}

module.exports = {
  createAppServer,
};
