import * as RemixIcons from "react-icons/ri";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const outputDir = join(process.cwd(), "public/icons/remix");

await mkdir(outputDir, { recursive: true });

const iconNames: string[] = [];

for (const [name, Icon] of Object.entries(RemixIcons)) {
  if (!/^Ri[A-Za-z0-9]+$/.test(name)) continue;
  if (typeof Icon !== "function") continue;

  const svg = renderToStaticMarkup(
    createElement(Icon, {
      size: 24,
      color: "#000000",
    }),
  );

  await writeFile(
    join(outputDir, `${name}.svg`),
    svg,
  );

  iconNames.push(name);
}

await writeFile(
  join(outputDir, "index.json"),
  JSON.stringify(iconNames.sort()),
);

console.log(`Generated ${iconNames.length} icons`);