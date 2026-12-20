import { initPage } from '../app/shell.js';
import { qs } from '../ui/dom.js';
import { mountSimulator } from '../ui/simulator.js';

initPage({ page: 'tool' });

const root = qs('#lab-sim-root');
if (root) {
  mountSimulator(root, { testIdPrefix: 'sim', saveDraft: true });
}
