const { execSync } = require('child_process');
try {
    execSync('npx tsc --noEmit', { stdio: 'pipe', encoding: 'utf-8' });
} catch (e) {
    console.log(e.stdout);
}
