// ESLint 10 flat config for Software Stories: the shared Stories base (eslint.base.config.mjs is a
// verbatim copy of the SDK's) plus what is specific to this app.
import { createBaseConfig } from './eslint.base.config.mjs';

export default createBaseConfig({
  // `archive/` is the legacy app and `do_not_check_in/` holds local secrets; the base config is
  // the SDK's file, linted there.
  extraIgnores: ['archive/**', 'do_not_check_in/**', 'eslint.base.config.mjs', 'public/**'],
  mobx: true,
  tsconfigRootDir: import.meta.dirname,
  // Netlify edge functions run on Deno, where relative imports name the .ts file.
  tsExtensionGlobs: ['netlify/**/*.ts'],
  vite: true,
});
