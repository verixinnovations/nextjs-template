import nextVitals from 'eslint-config-next/core-web-vitals';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextTs from 'eslint-config-next/typescript';
import boundaries from 'eslint-plugin-boundaries';

/**
 * Layer enforcement (see AGENTS.md "Non-negotiables").
 * Direction: app -> components/layouts -> lib/hooks -> services -> lib/utils.
 * stores/constants/types are leaves everyone may read.
 * `boundaries/dependencies` defaults to disallow; each policy below allows
 * one layer to import the layers beneath it. Anything unmatched is denied.
 */
const sel = (name) =>
  name === 'querykeys'
    ? { file: { categories: [name] } }
    : { element: { type: name } };
const allow = (from, to) => ({ from: sel(from), allow: [{ to: sel(to) }] });

const layerConfig = {
  files: [
    'app/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    'layouts/**/*.{ts,tsx}',
    'lib/**/*.{ts,tsx}',
    'services/**/*.{ts,tsx}',
    'stores/**/*.{ts,tsx}',
    'constants/**/*.{ts,tsx}',
    'types/**/*.{ts,tsx}',
  ],
  ignores: ['**/*.d.ts'],
  plugins: { boundaries },
  settings: {
    'boundaries/include': ['**/*.ts', '**/*.tsx'],
    'boundaries/root-path': import.meta.dirname,
    'boundaries/elements': [
      { type: 'app', pattern: 'app/**', partialMatch: false },
      { type: 'component', pattern: 'components/**', partialMatch: false },
      { type: 'layout', pattern: 'layouts/**', partialMatch: false },
      { type: 'hook', pattern: 'lib/hooks/**', partialMatch: false },
      { type: 'util', pattern: 'lib/utils/**', partialMatch: false },
      { type: 'plugin', pattern: 'lib/plugins/**', partialMatch: false },
      { type: 'validator', pattern: 'lib/validators/**', partialMatch: false },
      { type: 'service', pattern: 'services/**', partialMatch: false },
      { type: 'store', pattern: 'stores/**', partialMatch: false },
      { type: 'constant', pattern: 'constants/**', partialMatch: false },
      { type: 'typeof', pattern: 'types/**', partialMatch: false },
    ],
    'boundaries/files': [
      { category: 'querykeys', pattern: 'lib/query-keys.ts' },
    ],
    'boundaries/elements-single-match': true,
    'boundaries/files-single-match': true,
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        policies: [
          allow('app', 'component'),
          allow('app', 'layout'),
          allow('app', 'hook'),
          allow('app', 'store'),
          allow('app', 'constant'),
          allow('app', 'typeof'),
          allow('app', 'util'),
          allow('app', 'validator'),
          allow('app', 'querykeys'),
          allow('component', 'component'),
          allow('component', 'layout'),
          allow('component', 'hook'),
          allow('component', 'store'),
          allow('component', 'constant'),
          allow('component', 'typeof'),
          allow('component', 'util'),
          allow('component', 'plugin'),
          allow('component', 'validator'),
          allow('layout', 'component'),
          allow('layout', 'layout'),
          allow('layout', 'hook'),
          allow('layout', 'store'),
          allow('layout', 'constant'),
          allow('layout', 'typeof'),
          allow('layout', 'util'),
          allow('layout', 'plugin'),
          allow('layout', 'validator'),
          allow('hook', 'service'),
          allow('hook', 'store'),
          allow('hook', 'constant'),
          allow('hook', 'typeof'),
          allow('hook', 'util'),
          allow('hook', 'plugin'),
          allow('hook', 'validator'),
          allow('hook', 'querykeys'),
          allow('service', 'service'),
          allow('service', 'constant'),
          allow('service', 'typeof'),
          allow('service', 'util'),
          allow('service', 'plugin'),
          allow('service', 'validator'),
          allow('store', 'typeof'),
          allow('store', 'constant'),
          allow('store', 'util'),
          allow('util', 'typeof'),
          allow('util', 'constant'),
          allow('util', 'util'),
          allow('plugin', 'typeof'),
          allow('plugin', 'constant'),
          allow('plugin', 'util'),
          allow('plugin', 'plugin'),
          allow('validator', 'typeof'),
          allow('validator', 'constant'),
          allow('validator', 'util'),
          allow('validator', 'plugin'),
          allow('querykeys', 'typeof'),
          allow('querykeys', 'constant'),
          allow('querykeys', 'util'),
          allow('querykeys', 'plugin'),
          allow('typeof', 'typeof'),
          allow('typeof', 'constant'),
          allow('typeof', 'util'),
          allow('typeof', 'plugin'),
          allow('constant', 'typeof'),
          allow('constant', 'constant'),
          allow('constant', 'util'),
          allow('constant', 'plugin'),
        ],
      },
    ],
    'boundaries/no-unknown-files': 'off',
    'boundaries/no-unknown': 'off',
    'boundaries/no-unknown-dependencies': 'off',
  },
};

/** Only services/ may touch the network primitives. */
const noNetworkOutsideServices = {
  files: [
    'app/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    'layouts/**/*.{ts,tsx}',
    'lib/utils/**/*.{ts,tsx}',
    'lib/validators/**/*.{ts,tsx}',
    'lib/query-keys.ts',
    'stores/**/*.{ts,tsx}',
    'constants/**/*.{ts,tsx}',
  ],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'ky',
            message:
              'Only services/ may use ky (services/api.service.ts). Call a *.service.ts instead.',
          },
          {
            name: 'socket.io-client',
            message:
              'Only services/socket.service.ts may use socket.io-client. Subscribe through a hook in lib/hooks/.',
          },
        ],
        patterns: [
          {
            group: ['@/services/socket.service', '**/services/socket.service'],
            message:
              'Never import the socket service directly — subscribe through a hook in lib/hooks/.',
          },
        ],
      },
    ],
  },
};

const hooksKyOnly = {
  files: ['lib/hooks/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'ky',
            message:
              'Only services/ may use ky (services/api.service.ts). Call a *.service.ts instead.',
          },
          {
            name: 'socket.io-client',
            message:
              'Only services/socket.service.ts may use socket.io-client. Hooks call getSocket().subscribe through a hook.',
          },
        ],
      },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
  layerConfig,
  noNetworkOutsideServices,
  hooksKyOnly,
]);

export default eslintConfig;
