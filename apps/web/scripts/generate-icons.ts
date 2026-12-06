import * as RemixIcons from "react-icons/ri";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outputDir = join(process.cwd(), "public/icons/remix");

await mkdir(outputDir, { recursive: true });

const iconNames: string[] = [];
const symbols: string[] = [];

for (const [name, Icon] of Object.entries(RemixIcons)) {
	if (!/^Ri[A-Za-z0-9]+$/.test(name)) continue;
	if (typeof Icon !== "function") continue;

	const svg = renderToStaticMarkup(
		createElement(Icon, {
			size: 24,
			color: "#000000",
		}),
	);

	await writeFile(join(outputDir, `${name}.svg`), svg);

	const viewBox = svg.match(/\bviewBox="([^"]+)"/)?.[1];
	if (!viewBox) throw new Error(`Missing viewBox for ${name}`);

	const paths = svg.slice(svg.indexOf(">") + 1, -"</svg>".length);
	symbols.push(`<symbol id="${name}" viewBox="${viewBox}">${paths}</symbol>`);
	iconNames.push(name);
}

await writeFile(
	join(outputDir, "index.json"),
	JSON.stringify(iconNames.sort()),
);

await writeFile(
	join(outputDir, "sprite.svg"),
	`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`,
);

console.log(`Generated ${iconNames.length} icons`);
