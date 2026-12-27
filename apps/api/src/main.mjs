import { createCnsServer } from './app.mjs';

const port = Number(process.env.CNS_PORT || 3000);
const host = process.env.CNS_HOST || '127.0.0.1';

const { server } = createCnsServer();

server.listen(port, host, () => {
  console.log(`CN Solutions Clinic Management System v1.0.0 running at http://${host}:${port}`);
});
