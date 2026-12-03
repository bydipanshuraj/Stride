import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import tseslint from "typescript-eslint";

export default [
	{
		ignores: ["**/dist/**", "**/generated/**", "**/.agents/**"],
	},
	js.configs.recommended,
	...tseslint.configs.recommended,
	prettier,
];
