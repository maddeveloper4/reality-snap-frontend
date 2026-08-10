const fs = require('fs');
const path = require('path');
const backendRoutesDir = path.join(__dirname, '../backend/src/routes');
const appJsPath = path.join(__dirname, '../backend/src/app.js');

const files = fs.readdirSync(backendRoutesDir).filter(f => f.endsWith('.js'));
const backendEndpoints = new Set();
for (const file of files) {
  const content = fs.readFileSync(path.join(backendRoutesDir, file), 'utf8');
  let routePrefix = '/' + file.replace('.js', '');
  
  // Custom fixes for route prefixes based on filename
  if (file === 'savedSearches.js') routePrefix = '/saved-searches';

  const matches = [...content.matchAll(/router\.(get|post|put|delete|patch)\(['"](.*?)['"]/g)];
  for (const match of matches) {
    let method = match[1].toUpperCase();
    let route = match[2];
    if (route === '/') route = '';
    backendEndpoints.add(method + ' ' + routePrefix + route);
  }
}

const apiJsPath = path.join(__dirname, 'src/services/api.js');
const apiJsContent = fs.readFileSync(apiJsPath, 'utf8');
const frontendEndpoints = new Set();
const apiMatches = [...apiJsContent.matchAll(/api\.(get|post|put|delete|patch)\([`'"](.*?)[\?`'"]/g)];
for (const match of apiMatches) {
  let method = match[1].toUpperCase();
  let route = match[2];
  route = route.replace(/\$\{[^}]+\}/g, ':id');
  frontendEndpoints.add(method + ' ' + route);
}

const unimplemented = [];
for (const be of backendEndpoints) {
  let beGeneric = be.replace(/:[a-zA-Z0-9_]+/g, ':id');
  
  let found = false;
  for (const fe of frontendEndpoints) {
    let feGeneric = fe.replace(/:[a-zA-Z0-9_]+/g, ':id');
    if (feGeneric === beGeneric || feGeneric.replace(/\/$/, '') === beGeneric.replace(/\/$/, '')) {
      found = true;
      break;
    }
  }
  if (!found) unimplemented.push(be);
}

fs.writeFileSync('audit.json', JSON.stringify({backend: [...backendEndpoints], frontend: [...frontendEndpoints], unimplemented}, null, 2));
console.log('Audit complete, found ' + unimplemented.length + ' unimplemented endpoints.');
