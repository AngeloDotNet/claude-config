// Test del hook guard-patterns (batch A): blocchi con deroga kit-allow, attivo solo nei progetti del template.
// Eseguire con: node --test plugins/kit/tests/patterns.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "guard-write.mjs");

/** Cartella di progetto temporanea; `kit` = true aggiunge il marcatore .claude/rules/core.md. */
function project(kit = true) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-patterns-"));
  if (kit) {
    mkdirSync(path.join(dir, ".claude", "rules"), { recursive: true });
    writeFileSync(path.join(dir, ".claude", "rules", "core.md"), "# core\n");
  }
  return dir;
}

function write(file_path, content, cwd = project()) {
  const r = spawnSync(process.execPath, [script], {
    input: JSON.stringify({ cwd, tool_input: { file_path, content } }),
    encoding: "utf8",
    timeout: 15000,
    env: { ...process.env, KIT_LOG: "off" }, // i blocchi dei test non vanno nel registro reale (lib/blocchi.mjs)
  });
  return { code: r.status, err: r.stderr ?? "" };
}

// --- skip dei test ---

test("skip: test saltati o isolati bloccati nei file di test", () => {
  assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "lento")]\npublic void T() {}').code, 2);
  assert.equal(write("src/order.spec.ts", "it.skip('funziona', () => {});").code, 2);
  assert.equal(write("src/order.spec.ts", "describe.only('ordini', () => {});").code, 2);
});

test("skip: test attivi passano; .only fuori dai test non è controllato", () => {
  assert.equal(write("tests/OrderTests.cs", "[Fact]\npublic void T() {}").code, 0);
  assert.equal(write("src/app.ts", "list.only(1);").code, 0);
});

// --- deroga kit-allow ---

test("deroga: con id giusto e motivo, stessa riga o riga sopra, passa", () => {
  assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "lento")] // kit-allow: skip — rimandato alla CI notturna').code, 0);
  assert.equal(write("tests/OrderTests.cs", "// kit-allow: skip — rimandato alla CI notturna\n[Fact(Skip = \"lento\")]").code, 0);
});

test("deroga: id di un'altra regola, motivo vuoto o troppo corto non bastano", () => {
  assert.equal(write("tests/OrderTests.cs", '// kit-allow: inmemory — motivo lungo\n[Fact(Skip = "x")]').code, 2);
  assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "x")] // kit-allow: skip —').code, 2);
  assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "x")] // kit-allow: skip — ok').code, 2);
});

// --- Angular legacy ---

test("angular: NgModule e *ngIf bloccati, codice moderno passa", () => {
  assert.equal(write("src/app/app.module.ts", "@NgModule({ declarations: [] })\nexport class AppModule {}").code, 2);
  assert.equal(write("src/app/list.component.html", '<li *ngFor="let i of items">{{ i }}</li>').code, 2);
  assert.equal(write("src/app/list.component.html", "@for (i of items; track i) { <li>{{ i }}</li> }").code, 0);
});

// --- librerie vietate ---

test("librerie: Jest e MediatR bloccati in package.json e csproj, librerie consentite passano", () => {
  assert.equal(write("package.json", '{ "devDependencies": { "jest": "30.0.0" } }').code, 2);
  assert.equal(write("Api.csproj", '<PackageReference Include="MediatR" Version="12.0.0" />').code, 2);
  assert.equal(write("package.json", '{ "dependencies": { "@angular/core": "20.1.0" } }').code, 0);
});

// --- EF InMemory, API vietate, SQL interpolato ---

test("inmemory: UseInMemoryDatabase bloccato", () => {
  assert.equal(write("Tests/Setup.cs", 'options.UseInMemoryDatabase("db");').code, 2);
});

test("api vietata: AllowAnyOrigin, BinaryFormatter e MD5 bloccati", () => {
  assert.equal(write("Program.cs", "p.AllowAnyOrigin().AllowCredentials();").code, 2);
  assert.equal(write("Serializer.cs", "new BinaryFormatter().Serialize(s, o);").code, 2);
  assert.equal(write("Hash.cs", "var h = MD5.Create();").code, 2);
});

test("sql: FromSqlRaw con stringa interpolata bloccato, con parametri passa", () => {
  assert.equal(write("Repo.cs", 'db.Orders.FromSqlRaw($"SELECT * FROM Orders WHERE Id = {id}")').code, 2);
  assert.equal(write("Repo.cs", 'db.Orders.FromSqlRaw("SELECT * FROM Orders WHERE Id = {0}", id)').code, 0);
});

// --- Dockerfile e TLS ---

test("npm: install e ci senza --ignore-scripts bloccati nel Dockerfile, npm ci --ignore-scripts passa", () => {
  assert.equal(write("Dockerfile", "RUN npm install").code, 2);
  assert.equal(write("Dockerfile", "RUN npm ci").code, 2);
  assert.equal(write("Dockerfile", "RUN npm ci --ignore-scripts").code, 0);
});

test("tls: TrustServerCertificate=True bloccato in appsettings, Encrypt=True passa", () => {
  assert.equal(write("api/appsettings.json", '{"Db": "Server=db;TrustServerCertificate=True"}').code, 2);
  assert.equal(write("api/appsettings.json", '{"Db": "Server=db;Encrypt=True;TrustServerCertificate=False"}').code, 0);
});

// --- scorciatoie (controllo delle scorciatoie) ---

test("catch-vuoto: catch con blocco vuoto bloccato, catch con log passa", () => {
  assert.equal(write("src/Orders/OrderService.cs", "try { Run(); } catch (Exception) { }").code, 2);
  assert.equal(write("src/Orders/OrderService.cs", "try { Run(); } catch { }").code, 2);
  assert.equal(write("src/Orders/OrderService.cs", "try { Run(); } catch (Exception ex) { _log.LogError(ex, \"errore\"); throw; }").code, 0);
});

// --- attivazione ---

test("attivazione: nessun blocco in un progetto senza .claude/rules/core.md", () => {
  assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "x")]', project(false)).code, 0);
});

// --- progetto riconosciuto anche da una sottocartella (P0.5 dell'analisi) ---

test("sottocartella di un progetto del kit (repository git): i controlli restano attivi", () => {
  const root = project();
  mkdirSync(path.join(root, ".git"));
  const sub = path.join(root, "src", "Api");
  mkdirSync(sub, { recursive: true });
  try {
    assert.equal(write("tests/OrderTests.cs", '[Fact(Skip = "lento")]\npublic void T() {}', sub).code, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("kitRoot: radice dal basso fino a .git; fuori da un repository solo la cartella stessa", async () => {
  const { kitRoot } = await import("../scripts/lib/text.mjs");
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-root-"));
  try {
    // Repository con il marcatore nella radice: trovata da una sottocartella.
    const repo = path.join(base, "repo");
    mkdirSync(path.join(repo, ".git"), { recursive: true });
    mkdirSync(path.join(repo, ".claude", "rules"), { recursive: true });
    writeFileSync(path.join(repo, ".claude", "rules", "core.md"), "# core\n");
    mkdirSync(path.join(repo, "src", "Api"), { recursive: true });
    assert.equal(kitRoot(path.join(repo, "src", "Api")), repo);
    // Marcatore sopra il repository (come ~/.claude/rules personali): non vale per un repository senza regole.
    const home = path.join(base, "home");
    mkdirSync(path.join(home, ".claude", "rules"), { recursive: true });
    writeFileSync(path.join(home, ".claude", "rules", "core.md"), "# regole personali\n");
    const other = path.join(home, "altro");
    mkdirSync(path.join(other, ".git"), { recursive: true });
    mkdirSync(path.join(other, "src"), { recursive: true });
    assert.equal(kitRoot(path.join(other, "src")), null);
    // Fuori da un repository: una sottocartella della home non diventa «del kit».
    const loose = path.join(home, "appunti");
    mkdirSync(loose);
    const outsideRepo = !(() => {
      for (let d = loose; ; d = path.dirname(d)) {
        if (existsSync(path.join(d, ".git"))) return true;
        if (path.dirname(d) === d) return false;
      }
    })();
    // La cartella temporanea di sistema non dovrebbe stare in un repository; se ci sta, il caso non si verifica.
    if (outsideRepo) {
      assert.equal(kitRoot(loose), null);
      assert.equal(kitRoot(home), home);
    }
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

// --- P0.8 dell'analisi: forme su più righe, falsi positivi e deroga sopra un Edit ---

test("catch vuoto in stile Allman bloccato; con un commento o un'istruzione consentito", () => {
  assert.equal(write("src/A.cs", "try { Run(); }\ncatch (Exception ex)\n{\n}\n").code, 2);
  assert.equal(write("src/A.cs", "try { Run(); }\ncatch\n{\n\n}\n").code, 2);
  assert.equal(write("src/A.cs", "try { Run(); }\ncatch (Exception ex)\n{\n    logger.LogError(ex, \"x\");\n}\n").code, 0);
});

test("SQL raw: Async, interpolazione su più righe e concatenazione bloccate; parametri consentiti", () => {
  assert.equal(write("src/R.cs", "await db.Database.ExecuteSqlRawAsync($\"DELETE FROM T WHERE Id = {id}\");").code, 2);
  assert.equal(write("src/R.cs", "db.Orders.FromSqlRaw(\n    $@\"SELECT * FROM Orders\n      WHERE Name = '{name}'\");").code, 2);
  assert.equal(write("src/R.cs", "db.Orders.FromSqlRaw(\"SELECT * FROM Orders WHERE Name = '\" + name + \"'\");").code, 2);
  assert.equal(write("src/R.cs", "db.Orders.FromSqlRaw(\"SELECT * FROM Orders WHERE Name = {0}\", name);").code, 0);
});

test("MediatR e AutoMapper anche in Directory.Packages.props (PackageVersion)", () => {
  assert.equal(write("Directory.Packages.props", '<PackageVersion Include="MediatR" Version="12.4.1" />').code, 2);
  assert.equal(write("Directory.Packages.props", '<PackageVersion Include="FluentValidation" Version="11.9.0" />').code, 0);
});

test("falsi positivi: fitAddon.fit(), Object.only(), eval nei commenti e page.$eval non bloccati", () => {
  assert.equal(write("src/term.spec.ts", "fitAddon.fit();\nexpect(x).toBe(1);").code, 0);
  assert.equal(write("src/term.spec.ts", "const y = Object.only(1);").code, 0);
  assert.equal(write("src/a.ts", "// non usare mai eval() qui\nconst x = 1;").code, 0);
  assert.equal(write("src/a.ts", "/**\n * eval( è vietato\n */\nconst x = 1;").code, 0);
  assert.equal(write("e2e/a.spec.ts", "const t = await page.$eval('h1', (e) => e.textContent);").code, 0);
  assert.equal(write("src/a.ts", "const r = eval(code); // calcolo").code, 2);
  assert.equal(write("src/term.spec.ts", "fit('solo questo', () => {});").code, 2);
  assert.equal(write("src/term.spec.ts", "it.only('solo questo', () => {});").code, 2);
});

test("Edit: la deroga kit-allow sulla riga del file sopra la modifica è letta", () => {
  const dir = project();
  try {
    const file = path.join(dir, "src", "OrderTests.cs");
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, "// kit-allow: skip — rimandato alla CI notturna\n[Fact]\npublic void T() {}\n");
    const edit = (new_string) =>
      spawnSync(process.execPath, [script], {
        input: JSON.stringify({ cwd: dir, tool_input: { file_path: file, old_string: "[Fact]", new_string } }),
        encoding: "utf8",
        timeout: 15000,
        env: { ...process.env, KIT_LOG: "off" },
      }).status;
    assert.equal(edit('[Fact(Skip = "lento")]'), 0);
    writeFileSync(file, "// commento qualsiasi\n[Fact]\npublic void T() {}\n");
    assert.equal(edit('[Fact(Skip = "lento")]'), 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// --- file Blazor (.razor) ---

test("razor: le regole bloccanti del C# valgono anche nei .razor", () => {
  assert.equal(write("Pages/Ordini.razor", "@code {\n  void F() { try { G(); } catch { } }\n}").code, 2);
  assert.equal(write("Pages/Ordini.razor", "@code {\n  var h = MD5.Create();\n}").code, 2);
  assert.equal(write("Pages/Ordini.razor", '@code {\n  db.Database.ExecuteSqlRaw($"delete from t where id = {id}");\n}').code, 2);
  assert.equal(write("Pages/Ordini.razor", '@code {\n  o.UseInMemoryDatabase("x");\n}').code, 2);
  assert.equal(write("Pages/Ordini.razor", "@code {\n  var f = new BinaryFormatter();\n}").code, 2);
});

test("razor: async void bloccato in .razor e .razor.cs, async Task e gli altri .cs passano", () => {
  const code = "private async void Salva()\n{\n}";
  assert.match(write("Pages/Ordini.razor", `@code {\n${code}\n}`).err, /async-void/);
  assert.equal(write("Pages/Ordini.razor.cs", code).code, 2);
  assert.equal(write("Pages/Ordini.razor", "@code {\nprivate async Task Salva()\n{\n}\n}").code, 0);
  assert.equal(write("Services/Ordini.cs", code).code, 0);
});

test("razor: la deroga kit-allow vale in commento C# e in commento Razor", () => {
  const riga = "private async void Cambio(object? s, EventArgs e) { }";
  assert.equal(write("A.razor", `@code {\n// kit-allow: async-void — evento .NET che impone void\n${riga}\n}`).code, 0);
  assert.equal(write("A.razor", `@* kit-allow: async-void — evento .NET che impone void *@\n@code { ${riga} }`).code, 0);
});

test("razor: commenti e testo del markup che cita i nomi non bloccano", () => {
  assert.equal(write("A.razor", "@*\n  Mai async void Salva() né UseInMemoryDatabase(\n*@\n<p>ok</p>").code, 0);
  assert.equal(write("A.razor", "@code {\n  // MD5.Create( è vietato\n  /* eval( */\n}").code, 0);
  assert.equal(write("A.razor", "<p>Non usare async void nei componenti.</p>\n<li><b>BinaryFormatter</b></li>").code, 0);
});

test("razor: il codice dentro un attributo del markup resta controllato", () => {
  assert.equal(write("A.razor", '<button onclick="eval(x)">Vai</button>').code, 2);
  assert.equal(write("A.razor", "<p>@(MD5.Create())</p>").code, 2);
});
