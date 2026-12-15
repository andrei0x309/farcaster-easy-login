(async () => {
  const CONTENT_BUILD_PATH = 'src/client/content.js';
  const FETCH_PATCH_BUILD_PATH = 'src/client/fetch-patch.js';
  const fs = (await import('fs')).default;
  const path = (await import('path')).default;
  const pkg = JSON.parse(fs.readFileSync('dist/manifest.json').toString());
  pkg.content_scripts[0].js[0] = CONTENT_BUILD_PATH;
  if (pkg.content_scripts[1]) {
    pkg.content_scripts[1].js[0] = FETCH_PATCH_BUILD_PATH;
  }
  fs.writeFileSync('dist/manifest.json', JSON.stringify(pkg, null, 2));
  fs.writeFileSync('dist/' + CONTENT_BUILD_PATH, fs.readFileSync('src/client/content.js').toString());
  fs.writeFileSync('dist/' + FETCH_PATCH_BUILD_PATH, fs.readFileSync('src/client/fetch-patch.js').toString());
  const directory = 'dist/assets/';
  fs.readdir(directory, (err, files) => {
    if (!files) return;
    files.forEach((file) => {
      if (file.startsWith('content') || file.startsWith('fetch-patch')) {
        fs.unlinkSync(path.resolve(directory + file));
      }
    });
  });
})();