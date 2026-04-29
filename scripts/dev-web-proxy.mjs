import http from 'node:http';
import net from 'node:net';

const listenPort = 3000;
const targetHost = '127.0.0.1';
const targetPort = 8081;

function createHeaderBlock(headers) {
  return Object.entries(headers)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\r\n');
}

const server = http.createServer((request, response) => {
  const proxyRequest = http.request(
    {
      hostname: targetHost,
      port: targetPort,
      method: request.method,
      path: request.url,
      headers: {
        ...request.headers,
        host: `${targetHost}:${targetPort}`,
      },
    },
    (proxyResponse) => {
      response.writeHead(proxyResponse.statusCode ?? 500, proxyResponse.headers);
      proxyResponse.pipe(response);
    },
  );

  proxyRequest.on('error', () => {
    response.writeHead(502, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Proxy target is unavailable.');
  });

  request.pipe(proxyRequest);
});

server.on('upgrade', (request, socket, head) => {
  const upstream = net.connect(targetPort, targetHost, () => {
    upstream.write(
      `GET ${request.url} HTTP/${request.httpVersion}\r\n${createHeaderBlock({
        ...request.headers,
        host: `${targetHost}:${targetPort}`,
      })}\r\n\r\n`,
    );

    if (head.length) {
      upstream.write(head);
    }

    socket.pipe(upstream).pipe(socket);
  });

  upstream.on('error', () => {
    socket.destroy();
  });
});

server.listen(listenPort, () => {
  console.log(`dev web proxy listening on http://localhost:${listenPort} -> http://${targetHost}:${targetPort}`);
});
