// Verifies the optional web-demo client loads in cloud mode and persists browser changes through its API.
const { load, check, done } = require('./harness');

(async () => {
  const calls = [];
  const fetch = async (url, options = {}) => {
    calls.push({ url, options });
    if (!options.method) return { ok: true, status: 200, json: async () => ({ workspace: null }) };
    return { ok: true, status: 200 };
  };
  const { g, sleep } = load({ apiUrl: 'https://demo-api.test', fetch });
  await sleep(100);
  check('web mode enabled and workspace initialized', g('CLOUD_ENABLED') && g('cloudReady'));
  check('demo workspace id is generated', !!g('localStorage.getItem("s360demoid")'));

  g('ST.set("s360", {name:"Cloud demo project"})');
  await sleep(700);
  const writes = calls.filter(c => c.options.method === 'PUT');
  check('project changes are sent to the API', writes.length > 0);
  const sent = JSON.parse(writes[writes.length - 1].options.body);
  check('API write contains latest project and account data', sent.project.name === 'Cloud demo project' && !!sent.users.list.length);
  check('workspace id is used for API persistence', writes[writes.length - 1].url.includes(g('localStorage.getItem("s360demoid")')));
  done();
})().catch(err => {
  console.error(err);
  process.exit(1);
});
