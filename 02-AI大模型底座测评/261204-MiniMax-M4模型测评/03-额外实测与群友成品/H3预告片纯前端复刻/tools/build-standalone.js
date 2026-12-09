// Build the single-file version of the page: inline css/style.css and every js/*.js into index.html, and
// embed the reference clip as base64 (decoded to a blob URL at runtime) so one file can be opened on its own.
//
//   node tools/build-standalone.js                    # embeds reference/minimax-h3-teaser-720p.mp4
//   node tools/build-standalone.js --ref <file>       # embed another clip
//   node tools/build-standalone.js --no-ref           # recreation only (the compare modes appear after a clip is dropped in)
//
// The output is generated, never edited by hand: re-run after changing index.html, css/ or js/.
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const refArg = args.indexOf('--ref');
const noRef = args.indexOf('--no-ref') >= 0;
const refFile = noRef ? null : (refArg >= 0 ? args[refArg + 1] : 'reference/minimax-h3-teaser-720p.mp4');
const outName = 'its-coming-standalone.html';

function read(rel) { return fs.readFileSync(path.join(root, rel), 'utf8'); }

let refBlock = '<script>window.DB_REF_URL = null;</script>\n';
if (refFile) {
  const b64 = fs.readFileSync(path.join(root, refFile)).toString('base64');
  refBlock =
    '<script type="text/plain" id="db-ref">' + b64 + '</script>\n' +
    '<script>\n' +
    '// The reference clip above is base64; decode it once and hand the app a blob URL.\n' +
    '(function () {\n' +
    '  var el = document.getElementById("db-ref");\n' +
    '  var bin = atob(el.textContent);\n' +
    '  var n = bin.length, bytes = new Uint8Array(n);\n' +
    '  for (var i = 0; i < n; i++) bytes[i] = bin.charCodeAt(i);\n' +
    '  window.DB_REF_URL = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));\n' +
    '  window.DB_REF_NAME = ' + JSON.stringify(path.basename(refFile)) + ';\n' +
    '  el.textContent = "";\n' +
    '})();\n' +
    '</script>\n';
}

let html = read('index.html');
let styles = 0, scripts = 0;
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, function (m, href) {
  styles++;
  return '<style>\n' + read(href) + '</style>';
});
html = html.replace(/<script src="([^"]+)"><\/script>/g, function (m, src) {
  const js = read(src);
  if (/<\/script/i.test(js) || js.indexOf('<!--') >= 0) throw new Error(src + ': contains a sequence that would end or escape the inline script');
  scripts++;
  return (src === 'js/app.js' ? refBlock : '') + '<script>\n' + js + '\n</script>';
});

const left = html.match(/(?:src|href)="(?!data:|#)[^"]*"/g);
if (left) throw new Error('external references left in the output: ' + left.join(', '));
if (styles !== 1 || scripts < 1) throw new Error('unexpected index.html shape: ' + styles + ' stylesheet(s), ' + scripts + ' script(s)');

fs.writeFileSync(path.join(root, outName), html);
const size = fs.statSync(path.join(root, outName)).size;
console.log(outName + '  ' + (size / 1048576).toFixed(2) + ' MB  (' + styles + ' stylesheet, ' + scripts + ' scripts, ' + (refFile ? 'reference ' + refFile : 'no reference') + ')');
