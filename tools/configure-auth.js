const path = require('node:path');
const root = process.argv[2];
if (!root) throw Error('Firebase CLI module path required');
const auth = require(path.join(root, 'lib/auth'));
const { Client } = require(path.join(root, 'lib/apiv2'));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw Error('Firebase CLI login required');
auth.setRefreshToken(account.tokens.refresh_token);
const client = new Client({ urlPrefix: 'https://identitytoolkit.googleapis.com', apiVersion: 'admin/v2', auth: true });
const base = '/projects/vongquaymaymandien';
(async () => {
  let config;
  try { config = (await client.get(`${base}/config`)).body; }
  catch (error) {
    if (process.argv[3] !== 'enable' || !error.message.includes('404')) throw error;
    const init = new Client({ urlPrefix: 'https://identitytoolkit.googleapis.com', apiVersion: 'v2', auth: true });
    await init.post(`${base}/identityPlatform:initializeAuth`, {});
    config = (await client.get(`${base}/config`)).body;
  }
  console.log('PROJECT_CONFIG', JSON.stringify({ name: config.name, authorizedDomains: config.authorizedDomains, emailPasswordEnabled: !!config.signIn?.email?.enabled, anonymousEnabled: !!config.signIn?.anonymous?.enabled }));
  let google;
  try { google = (await client.get(`${base}/defaultSupportedIdpConfigs/google.com`)).body; }
  catch (error) { console.log('GOOGLE_CONFIG_ERROR', error.message); }
  console.log('GOOGLE_CONFIG', JSON.stringify({ name: google?.name, enabled: google?.enabled, hasClientId: !!google?.clientId }));
  if (process.argv[3] !== 'enable') return;
  if (google) {
    const result = await client.patch(`${base}/defaultSupportedIdpConfigs/google.com`, { ...google, enabled: true }, { queryParams: { updateMask: 'enabled' } });
    console.log('GOOGLE_ENABLED', result.body.enabled);
  } else {
    const result = await client.post(`${base}/defaultSupportedIdpConfigs`, { name: `${base}/defaultSupportedIdpConfigs/google.com`, enabled: true }, { queryParams: { idpId: 'google.com' } });
    console.log('GOOGLE_CREATED', JSON.stringify({ name: result.body.name, enabled: result.body.enabled }));
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
