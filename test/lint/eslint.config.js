// The rules for public/js, see lint.sh. They catch mistakes, the style is up to the code.
import js from '@eslint/js';
import globals from 'globals';

export default [
    js.configs.recommended,
    {
        files: ['public/js/**/*.js'],
        languageOptions: {
            ecmaVersion: 2022,
            // The topology module sends the files with its own, each one is a module for Icinga's define()
            sourceType: 'script',
            globals: {
                ...globals.browser,
                define: 'readonly'
            }
        },
        linterOptions: {
            reportUnusedDisableDirectives: 'error'
        },
        rules: {
            'eqeqeq': 'error',
            'no-shadow': ['error', { builtinGlobals: false }],
            'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
            'no-unused-vars': ['error', { args: 'after-used' }],
            'prefer-const': 'error',
            'no-var': 'error',
            'no-implicit-globals': 'error',
            'no-param-reassign': 'off',
            'no-unused-expressions': 'error',
            'no-useless-return': 'error',
            'no-else-return': 'off',
            'strict': ['error', 'function'],
            // No HTML from strings, so nothing can be forgotten to escape. Build elements, set text as text.
            'no-restricted-properties': ['error', ...['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'html',
                'write', 'writeln', 'parseFromString', 'createContextualFragment', 'setHTMLUnsafe', 'srcdoc'
            ].map(property => ({ property, message: 'No HTML from strings, use createElement and textContent.' }))],
            'no-restricted-globals': ['error', { name: 'DOMParser', message: 'No HTML from strings.' }],
            'no-restricted-syntax': ['error', {
                selector: 'MemberExpression[computed=true][property.type!="Identifier"]'
                    + '[property.value=/HTML|^write|^srcdoc$/]',
                message: 'No HTML from strings, use createElement and textContent.'
            }, {
                selector: 'CallExpression[callee.name=/^(jQuery|\\$)$/]'
                    + ' > :matches(TemplateLiteral, BinaryExpression, Literal[value=/</]):first-child',
                message: 'jQuery parses a string with a tag as HTML, give it an element or a plain selector.'
            }]
        }
    }
];
