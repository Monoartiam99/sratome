import {createServer} from 'node:http';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const envPort = process.env.PORT;
const nginxPort = process.env.NGINX_PORT;
const port =
  envPort && envPort !== nginxPort && Number(envPort) > 0 ? Number(envPort) : 3000;

const app = next({
  dev,
  hostname,
  port,
  // Use Webpack instead of Turbopack in dev so chunk URLs never contain encoded brackets
  // (%5Bturbopack%5D_...) that can fail to load behind the preview proxy.
  turbopack: false,
  webpack: true,
});
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const server = createServer((req, res) => {
      handle(req, res).catch((err) => {
        console.error('Error handling request:', err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end('Internal Server Error');
        }
      });
    });

    server.listen(port, hostname, () => {
      console.log(`SRATO me Next.js server running on http://${hostname}:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Next.js server:', err);
    process.exit(1);
  });
