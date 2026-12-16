// Shared ESLint 10 flat-config factory for the Stories React codebases.
// Replaces eslint-config-airbnb + eslint-config-airbnb-typescript + eslint-plugin-react.
import js from '@eslint/js';
import react from '@eslint-react/eslint-plugin';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { flatConfigs as importXConfigs } from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import mobxPlugin from 'eslint-plugin-mobx';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefreshPlugin from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import { configs as storybookConfigs } from 'eslint-plugin-storybook';
import globals from 'globals';
import { configs as tsConfigs } from 'typescript-eslint';

const ALL_FILES = ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'];
const TS_FILES = ['**/*.{ts,tsx,mts,cts}'];
const REACT_FILES = ['**/*.{ts,tsx,jsx}'];
const JSX_FILES = ['**/*.{jsx,tsx}'];
const CONFIG_FILES = ['**/*.config.{js,mjs,cjs,ts,mts}', '**/eslint.config.*', '**/eslint.base.config.*', '**/.storybook/**'];

// House rule 4: ban MUI barrel imports; one component per path.
const MUI_BARREL_PATHS = [
  {
    message: "Import one component per path (e.g. `import Box from '@mui/material/Box'`); hooks/utils/types from '@mui/material/styles'.",
    name: '@mui/material',
  },
  {
    message: "Import one icon per path (e.g. `import CloseIcon from '@mui/icons-material/Close'`).",
    name: '@mui/icons-material',
  },
  {
    message: "Import one component per path (e.g. `import Masonry from '@mui/lab/Masonry'`).",
    name: '@mui/lab',
  },
];

// Airbnb's no-param-reassign list + the MobX / reducer / immer names we use.
const PARAM_REASSIGN_ALLOWLIST = [
  'acc',
  'accumulator',
  'ctx',
  'context',
  'draft',
  'e',
  'req',
  'request',
  'res',
  'response',
  'self',
  'state',
  'staticContext',
];

// @eslint-react ships its own copies of the hooks / React Compiler rules.
// eslint-plugin-react-hooks 7 is the canonical source, so switch the duplicates off.
const ESLINT_REACT_HOOK_DUPLICATES = {
  '@eslint-react/error-boundaries': 'off',
  '@eslint-react/exhaustive-deps': 'off',
  '@eslint-react/globals': 'off',
  '@eslint-react/immutability': 'off',
  '@eslint-react/purity': 'off',
  '@eslint-react/refs': 'off',
  '@eslint-react/rules-of-hooks': 'off',
  '@eslint-react/set-state-in-effect': 'off',
  '@eslint-react/set-state-in-render': 'off',
  '@eslint-react/static-components': 'off',
  '@eslint-react/unsupported-syntax': 'off',
  '@eslint-react/use-memo': 'off',
};

/**
 * @param {object} options
 * @param {string} options.tsconfigRootDir  Absolute dir containing tsconfig.json
 *   (pass import.meta.dirname).
 * @param {string[]} [options.extraIgnores]  Extra global ignore globs.
 * @param {boolean} [options.mobx]  Enable eslint-plugin-mobx + store-friendly rules.
 * @param {boolean} [options.storybook]  Enable eslint-plugin-storybook flat/recommended.
 * @param {boolean} [options.vite]  Enable eslint-plugin-react-refresh (Vite HMR). Default true.
 * @param {string[]} [options.testGlobs]  Test files: jest/node globals, devDependencies allowed.
 * @param {string[]} [options.tsExtensionGlobs]  Files where `./x.ts` imports are REQUIRED
 *   (node --experimental-strip-types --test).
 */
export function createBaseConfig({
  tsconfigRootDir,
  extraIgnores = [],
  mobx = false,
  storybook = false,
  vite = true,
  testGlobs = ['**/*.test.{ts,tsx}'],
  tsExtensionGlobs = [],
} = {}) {
  if (!tsconfigRootDir) {
    throw new Error('createBaseConfig: tsconfigRootDir is required (pass import.meta.dirname)');
  }

  const devDependencyGlobs = [
    ...testGlobs,
    ...CONFIG_FILES,
    '**/*.stories.*',
    '**/__mocks__/**',
    '**/test-utils/**',
    '**/tests/**',
    'scripts/**',
  ];

  return defineConfig([
    globalIgnores(
      ['**/dist/**', '**/node_modules/**', '**/coverage/**', '**/storybook-static/**', ...extraIgnores],
      'base/ignores',
    ),

    {
      name: 'base/linter-options',
      linterOptions: {
        reportUnusedDisableDirectives: 'error',
        reportUnusedInlineConfigs: 'error',
      },
    },

    {
      name: 'base/language',
      files: ALL_FILES,
      extends: [js.configs.recommended],
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        globals: { ...globals.browser, ...globals.es2021 },
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    },

    // ---- TypeScript (typed linting, house rule 10) ----
    {
      name: 'base/typescript',
      files: TS_FILES,
      // `recommended` plus a curated set of type-aware rules. The full `recommendedTypeChecked`
      // preset adds the `no-unsafe-*` family, which airbnb-typescript never enabled and which fires
      // on every JSON/`unknown`-typed payload the Stories apps handle; keep the rules that catch
      // bugs.
      extends: [tsConfigs.recommended],
      languageOptions: {
        parserOptions: {
          projectService: true,
          tsconfigRootDir,
        },
      },
      rules: {
        '@typescript-eslint/await-thenable': 'error',
        '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
        '@typescript-eslint/no-floating-promises': 'error',
        '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
        '@typescript-eslint/no-unnecessary-type-assertion': 'error',
        '@typescript-eslint/prefer-promise-reject-errors': 'error',
        // Jest/Vitest `expect(obj.method)` and MobX `reaction(() => this.x)` trip this constantly.
        '@typescript-eslint/unbound-method': 'off',
        // House rule 5
        '@typescript-eslint/no-unused-vars': [
          'error',
          {
            args: 'all',
            argsIgnorePattern: '^_',
            caughtErrors: 'all',
            caughtErrorsIgnorePattern: '^_',
            destructuredArrayIgnorePattern: '^_',
            ignoreRestSiblings: true,
            varsIgnorePattern: '^_',
          },
        ],
        // House rule 4 (TS-aware variant so `import type` is also caught)
        '@typescript-eslint/no-restricted-imports': ['error', { paths: MUI_BARREL_PATHS }],
        // Airbnb-typescript carried these over from airbnb-base
        '@typescript-eslint/no-shadow': 'error',
        '@typescript-eslint/no-use-before-define': 'off', // house: was 0 in every repo
        '@typescript-eslint/no-explicit-any': 'error',
      },
    },

    // ---- Imports (house rules 6 and 8) ----
    {
      name: 'base/imports',
      files: ALL_FILES,
      extends: [importXConfigs.recommended, importXConfigs.typescript],
      plugins: { 'simple-import-sort': simpleImportSort },
      settings: {
        'import-x/resolver-next': [
          createTypeScriptImportResolver({ alwaysTryTypes: true, project: tsconfigRootDir }),
        ],
      },
      rules: {
        'import-x/extensions': [
          'error',
          'ignorePackages',
          { cjs: 'never', js: 'never', jsx: 'never', mjs: 'never', ts: 'never', tsx: 'never' },
        ],
        'import-x/first': 'error',
        'import-x/newline-after-import': 'error',
        'import-x/no-cycle': ['error', { maxDepth: '∞' }],
        'import-x/no-duplicates': 'error',
        'import-x/no-extraneous-dependencies': [
          'error',
          { devDependencies: devDependencyGlobs, optionalDependencies: false },
        ],
        'import-x/no-mutable-exports': 'error',
        'import-x/no-named-default': 'error',
        'import-x/no-self-import': 'error',
        'import-x/no-useless-path-segments': ['error', { commonjs: true }],
        'import-x/prefer-default-export': 'off',
        'simple-import-sort/exports': 'error',
        'simple-import-sort/imports': 'error',
      },
    },

    // ---- React (house rules 1-3) ----
    {
      name: 'base/react',
      files: REACT_FILES,
      extends: [
        // recommended-type-checked + strict extras (no-class-component, no-unstable-default-props,
        // jsx-no-useless-fragment, dom-no-missing-button-type, dom-no-unsafe-target-blank,
        // no-unused-props...)
        react.configs['strict-type-checked'],
        jsxA11y.flatConfigs.recommended,
        reactHooks.configs.flat.recommended,
      ],
      rules: {
        ...ESLINT_REACT_HOOK_DUPLICATES,
        // The SDK's React peer range still includes 18: `<Ctx value>`, `use(Ctx)` and ref-as-prop
        // need React 19 at runtime, so keep `.Provider`, `useContext` and `forwardRef`.
        '@eslint-react/no-context-provider': 'off',
        '@eslint-react/no-forward-ref': 'off',
        '@eslint-react/no-use-context': 'off',
        // Extra dom / naming rules that `react/all` used to give us
        '@eslint-react/dom-no-unknown-property': 'error',
        '@eslint-react/dom-no-string-style-prop': 'error',
        '@eslint-react/no-duplicate-key': 'error',
        '@eslint-react/no-missing-component-display-name': 'error',
        '@eslint-react/no-unused-props': 'error',
        '@eslint-react/no-unstable-default-props': 'error',
        '@eslint-react/no-array-index-key': 'error',
        '@eslint-react/jsx-no-useless-fragment': 'error',
        '@eslint-react/no-leaked-conditional-rendering': 'error',
        // Airbnb's setting: `autoFocus` on a component (MUI TextField, Dialog...) is its own call.
        'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
        // Airbnb/hooks severity
        'react-hooks/exhaustive-deps': 'error',
      },
    },

    // ---- Style (the deprecated-core / eslint-plugin-react formatting rules Airbnb enforced) ----
    {
      name: 'base/style',
      files: ALL_FILES,
      plugins: { '@stylistic': stylistic },
      rules: {
        '@stylistic/arrow-parens': ['error', 'always'],
        '@stylistic/comma-dangle': ['error', 'always-multiline'],
        '@stylistic/eol-last': 'error',
        '@stylistic/jsx-curly-brace-presence': ['error', { children: 'never', props: 'never' }],
        '@stylistic/jsx-pascal-case': 'error',
        '@stylistic/jsx-quotes': ['error', 'prefer-double'],
        '@stylistic/jsx-self-closing-comp': 'error',
        '@stylistic/jsx-shorthand-boolean': 'error',
        // Airbnb's exact max-len settings (it used 100, never overridden in our repos)
        '@stylistic/max-len': [
          'error',
          100,
          2,
          {
            ignoreComments: false,
            ignoreRegExpLiterals: true,
            ignoreStrings: true,
            ignoreTemplateLiterals: true,
            ignoreUrls: true,
          },
        ],
        '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
        '@stylistic/no-trailing-spaces': 'error',
        '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
        '@stylistic/semi': ['error', 'always'],
      },
    },

    // ---- Core house rules (9) + the Airbnb best-practice opinions worth keeping ----
    {
      name: 'base/house',
      files: ALL_FILES,
      rules: {
        'arrow-body-style': ['error', 'as-needed'],
        'class-methods-use-this': 'off',
        curly: ['error', 'multi-line'],
        'default-case': ['error', { commentPattern: '^no default$' }],
        eqeqeq: ['error', 'always', { null: 'ignore' }],
        'no-bitwise': 'error',
        'no-console': 'warn',
        'no-else-return': ['error', { allowElseIf: false }],
        'no-lonely-if': 'error',
        'no-nested-ternary': 'error',
        'no-param-reassign': [
          'error',
          { ignorePropertyModificationsFor: PARAM_REASSIGN_ALLOWLIST, props: true },
        ],
        'no-plusplus': 'off',
        'no-restricted-syntax': [
          'error',
          { message: 'for..in iterates prototype keys; use Object.{keys,values,entries}.', selector: 'ForInStatement' },
          { message: 'Labels are a form of GOTO.', selector: 'LabeledStatement' },
          { message: '`with` is disallowed in strict mode.', selector: 'WithStatement' },
        ],
        'no-return-assign': ['error', 'always'],
        'no-underscore-dangle': ['error', { allow: ['__typename'], allowAfterThis: true, allowFunctionParams: true }],
        'no-unneeded-ternary': ['error', { defaultAssignment: false }],
        'no-var': 'error',
        'object-shorthand': ['error', 'always'],
        // allowNamedFunctions: MobX `observer(function Name() {})` keeps displayName
        'prefer-arrow-callback': ['error', { allowNamedFunctions: true, allowUnboundThis: true }],
        'prefer-const': ['error', { destructuring: 'any', ignoreReadBeforeAssign: true }],
        'prefer-destructuring': [
          'error',
          {
            AssignmentExpression: { array: true, object: false },
            VariableDeclarator: { array: false, object: true },
          },
          { enforceForRenamedProperties: false },
        ],
        'prefer-template': 'error',
        'spaced-comment': ['error', 'always', { markers: ['/'] }],
      },
    },

    // ---- Vite React Refresh (house rule 7) ----
    vite && {
      name: 'base/react-refresh',
      files: JSX_FILES,
      ignores: ['**/*.stories.*', '**/*.test.{jsx,tsx}'],
      plugins: { 'react-refresh': reactRefreshPlugin },
      rules: {
        'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      },
    },

    // ---- MobX stores ----
    mobx && {
      name: 'base/mobx',
      files: TS_FILES,
      extends: [mobxPlugin.configs.recommended],
      rules: {
        'mobx/exhaustive-make-observable': 'error',
        'mobx/unconditional-make-observable': 'error',
      },
    },

    // ---- Storybook ----
    storybook && [
      ...storybookConfigs['flat/recommended'],
      { name: 'base/storybook-unignore', ignores: ['!.storybook'] },
    ],

    // ---- Tests ----
    {
      name: 'base/tests',
      files: testGlobs,
      languageOptions: { globals: { ...globals.jest, ...globals.node } },
      rules: {
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },

    // ---- Explicit .ts extensions for node --experimental-strip-types --test ----
    tsExtensionGlobs.length > 0 && {
      name: 'base/ts-extensions',
      files: tsExtensionGlobs,
      rules: {
        'import-x/extensions': ['error', 'ignorePackages', { ts: 'always' }],
      },
    },

    // ---- Config files (untyped JS) ----
    {
      name: 'base/config-files',
      files: ['**/*.config.{js,mjs,cjs}', '**/eslint.config.*', '**/eslint.base.config.*'],
      languageOptions: { globals: globals.node },
      rules: { 'import-x/no-extraneous-dependencies': 'off' },
    },
  ].filter(Boolean).flat());
}
