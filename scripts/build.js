import { watch } from "node:fs/promises";

const js = {
  entrypoints: ["./src/jdatepicker.js"],
  target: "browser",
  format: "iife",
};

async function build() {
  await Promise.all([
    Bun.build({ ...js, outdir: "./dist" }),
    Bun.build({
      ...js,
      outdir: "./dist",
      naming: "jdatepicker.min.js",
      minify: true,
    }),
    Bun.build({
      entrypoints: ["./src/jdatepicker.css"],
      outdir: "./dist",
      minify: true,
    }),
  ]);
  console.log("Built jdatepicker.js, jdatepicker.min.js and jdatepicker.css");
}

if (Bun.argv.includes("--watch")) {
  const changes = watch("./src");
  await build();
  for await (const { filename } of changes) {
    if (filename?.endsWith(".js") || filename === "jdatepicker.css") {
      try {
        await build();
      } catch (error) {
        console.error(error);
      }
    }
  }
} else {
  await build();
}
