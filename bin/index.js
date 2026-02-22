#!/usr/bin/env node

import inquirer from "inquirer";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ⭐ FINAL FIX: resolve template folder RELIABLY in all install modes
const templatePath = fileURLToPath(new URL("../template", import.meta.url));

async function run() {
  const { projectName } = await inquirer.prompt([
    {
      name: "projectName",
      type: "input",
      message: "Project name:",
      default: "my-tailwind-app"
    }
  ]);

  const targetPath = path.join(process.cwd(), projectName);

  console.log("TEMPLATE PATH:", templatePath);

  if (!fs.existsSync(templatePath)) {
    console.error("❌ Template folder not found:", templatePath);
    return;
  }

  if (fs.existsSync(targetPath)) {
    console.error(`❌ Folder "${projectName}" already exists.`);
    return;
  }

  try {
    await fs.copy(templatePath, targetPath);
  } catch (err) {
    console.error("❌ Failed to copy template:", err.message);
    return;
  }

  const pkgPath = path.join(targetPath, "package.json");

  if (!fs.existsSync(pkgPath)) {
    console.error("❌ package.json was not copied. Check template folder.");
    return;
  }

  const raw = fs.readFileSync(pkgPath, "utf8").trim();

  if (!raw) {
    console.error("❌ package.json is empty. Copy failed.");
    return;
  }

  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch (err) {
    console.error("❌ Invalid JSON in package.json:", err.message);
    return;
  }

  pkg.name = projectName;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

  console.log(`\n🎉 Project created: ${projectName}`);
  console.log(`\nNext steps:`);
  console.log(`  cd ${projectName}`);
  console.log(`  npm install`);
  console.log(`  npm run dev\n`);
}

run();