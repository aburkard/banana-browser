// Read-only and keyless. Keep provider availability checks out of the offline test suite.
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';

const server = await createServer({
  optimizeDeps: {noDiscovery: true, include: []},
  server: {middlewareMode: true, watch: null, hmr: {server: createHttpServer()}},
});
const { IMAGE_MODELS, CLICK_MODELS } = await server.ssrLoadModule('/src/browser.ts').finally(() => server.close());

async function catalog(path) {
  const response = await fetch('https://openrouter.ai/api/v1/' + path, {signal: AbortSignal.timeout(30_000)});
  if (!response.ok) throw new Error(path + ' returned HTTP ' + response.status);
  const {data} = await response.json();
  return new Map(data.map(model => [model.id, model]));
}

const [images, clicks] = await Promise.all([catalog('images/models'), catalog('models')]);
let checked = 0;
function check(ok, model, detail) {
  if (ok) return;
  console.error(model + ' — ' + detail);
  process.exitCode = 1;
}

for (const spec of Object.values(IMAGE_MODELS)) {
  if (!spec.openRouter) continue;
  checked++;
  const params = images.get(spec.model)?.supported_parameters;
  check(params, spec.model, 'missing image model');
  if (!params) continue;
  for (const [param, value] of Object.entries(spec.openRouter.params)) {
    check(params[param]?.values?.includes(value), spec.model, 'unsupported ' + param + '=' + value);
  }
  const refs = params.input_references;
  check(refs?.min === 0 && refs.max >= spec.maxInputImages && (refs.min_edge ?? 0) <= spec.openRouter.minEdge,
    spec.model, 'reference requirements changed');
}

for (const spec of Object.values(CLICK_MODELS)) {
  if (spec.provider !== 'openrouter') continue;
  checked++;
  const model = clicks.get(spec.model);
  check(model?.architecture.input_modalities.includes('image') && model.architecture.output_modalities.includes('text'),
    spec.model, 'missing vision or text support');
  check(spec.reasoningEfforts.every(level => model?.reasoning?.supported_efforts?.includes(level)),
    spec.model, 'reasoning levels changed');
}
console.log('Checked ' + checked + ' OpenRouter configurations.');
