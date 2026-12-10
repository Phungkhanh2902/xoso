const path = require('node:path');
const root = process.argv[2];
const auth = require(path.join(root, 'lib/auth'));
const { Client } = require(path.join(root, 'lib/apiv2'));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw Error('Firebase CLI login required');
auth.setRefreshToken(account.tokens.refresh_token);
const client = new Client({ urlPrefix: 'https://identitytoolkit.googleapis.com', apiVersion: 'v1', auth: true });
client.post('/projects/xoso-51369/accounts:lookup', { localId: ['Asp2UqTBXkeH9ASWP9M5QY3aUZ43'] })
  .then(result => {
    const user = result.body.users?.[0];
    console.log(JSON.stringify({ found: !!user, emailMatches: user?.email?.toLowerCase() === 'admin@gmail.com', disabled: !!user?.disabled }));
    if (!user || user.email?.toLowerCase() !== 'admin@gmail.com' || user.disabled) process.exitCode = 1;
  })
  .catch(error => { console.error(error.message); process.exitCode = 1; });
