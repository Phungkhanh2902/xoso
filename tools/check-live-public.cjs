const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const pages = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  const target = pages.find(page => page.type === 'page' && page.url === 'about:blank') || pages.find(page => page.type === 'page');
  if (!target) throw Error('Chrome page not found');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const failures = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id) {
      if (message.method === 'Runtime.exceptionThrown') failures.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      return;
    }
    const reply = pending.get(message.id);
    if (!reply) return;
    pending.delete(message.id);
    message.error ? reply.reject(Error(message.error.message)) : reply.resolve(message.result);
  };
  function call(method, params = {}) {
    const requestId = ++id;
    return new Promise((resolve, reject) => {
      pending.set(requestId, { resolve, reject });
      socket.send(JSON.stringify({ id: requestId, method, params }));
    });
  }
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  await call('Page.navigate', { url: `https://xoso-51369.web.app/?check=${Date.now()}` });
  failures.length = 0;
  await delay(8000);
  const status = await call('Runtime.evaluate', { expression: `({ready: document.readyState, status: document.querySelector('#authStatus')?.textContent, authVisible: !document.querySelector('#authForm')?.hidden, cloud: typeof CloudStore, firebase: typeof firebase, employees: state.employees.length, winners: state.winners.length, prizes: state.prizes.length, loaded: cloudLoaded, revision: cloudEvent?.revision ?? null})`, returnByValue: true });
  const database = await call('Runtime.evaluate', { expression: `firebase.database().ref('program').once('value').then(snapshot => snapshot.val() === null ? 'empty' : 'ready').catch(error => error.message)`, awaitPromise: true, returnByValue: true });
  const mainFailures = [...failures];
  failures.length = 0;
  await call('Page.navigate', { url: `https://xoso-51369.web.app/admin?check=${Date.now()}` });
  await delay(4500);
  const admin = await call('Runtime.evaluate', { expression: `({ready: document.readyState, title: document.title, signInVisible: !document.querySelector('#authForm')?.hidden, planHidden: document.querySelector('#planForm')?.hidden, cloud: typeof CloudStore})`, returnByValue: true });
  console.log(JSON.stringify({ page: status.result.value, database: database.result.value, mainFailures, admin: admin.result.value, adminFailures: failures }));
  socket.close();
})().catch(error => { console.error(error.message); process.exitCode = 1; });
