import http from 'node:http';

const port = Number(process.env.CNS_PORT || 3000);
const host = process.env.CNS_HOST || '127.0.0.1';

const req = http.get({ host, port, path: '/api/v1/health', timeout: 3000 }, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('CN Solutions healthcheck OK:', body);
      process.exit(0);
    }
    console.error('CN Solutions healthcheck failed:', res.statusCode, body);
    process.exit(1);
  });
});

req.on('error', (err) => {
  console.error('CN Solutions healthcheck unreachable:', err.message);
  process.exit(1);
});
