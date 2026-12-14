import { createServer } from 'vite';

async function testServer() {
  const server = await createServer({
    server: { port: 5173 }
  });
  await server.listen();
  console.log('Vite server running at:', server.resolvedUrls.local[0]);
  
  const res = await fetch('http://localhost:5173');
  console.log('HTTP Status:', res.status);
  const text = await res.text();
  console.log('HTML Length:', text.length);
  console.log('Contains viewport:', text.includes('viewport'));
  console.log('Contains root:', text.includes('id="root"'));
  
  await server.close();
  console.log('Server stopped successfully.');
}

testServer().catch(err => {
  console.error(err);
  process.exit(1);
});
