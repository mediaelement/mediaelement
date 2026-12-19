const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
	{
		ignores: [
			'build/**',
			'node_modules/**',
			'playwright-report/**',
			'test-results/**'
		]
	},
	js.configs.recommended,
	{
		languageOptions: {
			ecmaVersion: 2018,
			sourceType: 'module',
			globals: {
				...globals.browser,
				...globals.node,
				...globals.mocha,
				...globals.jquery
			}
		},
		rules: {
			'no-console': 0,
			'no-undef': 0,
			'no-case-declarations': 0,
			'no-empty': 0,
			'no-unused-vars': ['error', {caughtErrors: 'none'}],
			'no-useless-assignment': 0
		}
	}
];
