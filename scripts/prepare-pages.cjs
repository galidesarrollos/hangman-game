const { buildWebPages } = require('./web-pages.cjs');

const outputFlag = process.argv.indexOf('--output');
const outputDirectory = outputFlag === -1 ? 'docs' : process.argv[outputFlag + 1];
if (!outputDirectory) throw new Error('Falta el directorio después de --output.');
buildWebPages(outputDirectory);
console.log(`Páginas públicas y rutas del juego generadas en ${outputDirectory}.`);
