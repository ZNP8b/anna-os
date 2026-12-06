import { copyFile, mkdir, readdir, rename, rmdir } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { stdout } from "node:process";

const clientBuildDirectory = resolve("build/client");
const generatedHtmlFiles = await findHtmlFiles(clientBuildDirectory);

stdout.write(
  [
    "React Router generated HTML files:",
    ...generatedHtmlFiles.map(
      (file) => `  ${relative(clientBuildDirectory, file)}`,
    ),
  ].join("\n") + "\n",
);

const notFoundSuffix = ["404", "index.html"].join(sep);
const prerenderedNotFoundPages = generatedHtmlFiles.filter((file) =>
  file.endsWith(notFoundSuffix),
);

if (prerenderedNotFoundPages.length !== 1) {
  throw new Error(
    `Expected exactly one prerendered ${notFoundSuffix}; found ${prerenderedNotFoundPages.length}.`,
  );
}

const prerenderOutputDirectory = dirname(
  dirname(prerenderedNotFoundPages[0]),
);

if (prerenderOutputDirectory !== clientBuildDirectory) {
  stdout.write(
    `Flattening React Router basename output from ${relative(
      clientBuildDirectory,
      prerenderOutputDirectory,
    )}/ into the GitHub Pages artifact root.\n`,
  );
  await moveDirectoryContents(prerenderOutputDirectory, clientBuildDirectory);
}

await copyFile(
  join(clientBuildDirectory, "404", "index.html"),
  join(clientBuildDirectory, "404.html"),
);

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = join(directory, entry.name);
      if (entry.isDirectory()) {
        return findHtmlFiles(entryPath);
      }

      return entry.isFile() && entry.name.endsWith(".html") ? [entryPath] : [];
    }),
  );

  return nestedFiles.flat();
}

async function moveDirectoryContents(sourceDirectory, destinationDirectory) {
  const entries = await readdir(sourceDirectory, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = join(sourceDirectory, entry.name);
    const destinationPath = join(destinationDirectory, entry.name);

    if (entry.isDirectory()) {
      await mkdir(destinationPath, { recursive: true });
      await moveDirectoryContents(sourcePath, destinationPath);
      continue;
    }

    await rename(sourcePath, destinationPath);
  }

  await rmdir(sourceDirectory);
}
