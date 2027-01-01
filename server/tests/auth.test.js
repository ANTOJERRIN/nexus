const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const routes = require('../routes/auth');
test('login and join reject non-string names and trim valid names', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/auth', routes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const route of ['login', 'join']) {
    for (const name of [null, 42, {}, [], '  ']) {
      const result = await fetch(base + '/auth/' + route, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({name})
      });
      assert.equal(result.status, 400);
    }
    const result = await fetch(base + '/auth/' + route, {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({name: ' Learner '})
    });
    assert.equal(result.status, 200);
    assert.equal((await result.json()).name, 'Learner');
  }
});
