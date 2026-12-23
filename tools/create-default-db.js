const path = require('node:path');
const root = process.argv[2];
if (!root) throw Error('Firebase CLI module path required');
const auth = require(path.join(root, 'lib/auth'));
const db = require(path.join(root, 'lib/management/database'));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw Error('Firebase CLI login required');
auth.setRefreshToken(account.tokens.refresh_token);
db.createInstance('vongquaymaymandien', 'vongquaymaymandien-default-rtdb', db.DatabaseLocation.ASIA_SOUTHEAST1, db.DatabaseInstanceType.DEFAULT_DATABASE)
  .then(instance => console.log(JSON.stringify(instance, null, 2)))
  .catch(error => { console.error(error.message); process.exitCode = 1; });
