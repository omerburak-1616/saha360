import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inspectFile, MAX_FILE_BYTES, MAX_FILE_MB } from "../src/lib/file-check.ts";
import { canInviteRole, parseInviteForm } from "../src/lib/invite.ts";
import { CHOICE_SIZE, PAGE_SIZE, pageRange, takePage } from "../src/lib/pagination.ts";

test("dosya üst sınırı 20 MB", () => {
  assert.equal(MAX_FILE_MB, 20);
  assert.equal(MAX_FILE_BYTES, 20 * 1024 * 1024);
  const tooBig = inspectFile({
    size: MAX_FILE_BYTES + 1,
    type: "application/pdf",
    name: "plan.pdf",
  });
  assert.equal(tooBig.ok, false);
  const ok = inspectFile({
    size: MAX_FILE_BYTES,
    type: "application/pdf",
    name: "plan.pdf",
  });
  assert.equal(ok.ok, true);
});

test("yalnız izinli dosya türleri yüklenir", () => {
  const exe = inspectFile({ size: 10, type: "application/octet-stream", name: "a.exe" });
  assert.equal(exe.ok, false);
  const mismatch = inspectFile({ size: 10, type: "image/png", name: "a.pdf" });
  assert.equal(mismatch.ok, false);
});

test("şef yalnızca çalışan davet eder, admin şef ve çalışan davet eder", () => {
  assert.equal(canInviteRole("admin", "santiye_sefi"), true);
  assert.equal(canInviteRole("admin", "calisan"), true);
  assert.equal(canInviteRole("santiye_sefi", "calisan"), true);
  assert.equal(canInviteRole("santiye_sefi", "santiye_sefi"), false);
  assert.equal(canInviteRole("santiye_sefi", "admin"), false);
  assert.equal(canInviteRole("calisan", "calisan"), false);
});

test("davet formu e-posta, ad, rol ve şantiye ister", () => {
  const siteId = "11111111-1111-4111-8111-111111111111";
  const bad = parseInviteForm({
    email: "degil",
    fullName: "",
    role: "admin",
    siteId: "",
  });
  assert.equal(bad.ok, false);
  const good = parseInviteForm({
    email: "saha@example.com",
    fullName: "Ayşe Kaya",
    role: "calisan",
    siteId,
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.value.email, "saha@example.com");
    assert.equal(good.value.siteId, siteId);
  }
});

test("storage silme politikası owner_id metnini kullanır", () => {
  const delivery = readFileSync("supabase/delivery.sql", "utf8");
  const rls = readFileSync("supabase/rls.sql", "utf8");
  assert.match(delivery, /owner_id = \(select auth\.uid\(\)::text\)/);
  assert.match(rls, /owner_id = \(select auth\.uid\(\)::text\)/);
  assert.doesNotMatch(delivery, /owner = auth\.uid\(\)/);
  assert.doesNotMatch(rls, /owner = auth\.uid\(\)/);
});

test("davet tetikleyicisi yalnız Auth davetini kabul eder", () => {
  const delivery = readFileSync("supabase/delivery.sql", "utf8");
  const rls = readFileSync("supabase/rls.sql", "utf8");
  assert.match(delivery, /if new\.invited_at is null then/);
  assert.match(rls, /if new\.invited_at is null then/);
  assert.match(delivery, /invited_role not in \('santiye_sefi', 'calisan'\)/);
});

test("davet işlevi JWT kimliğini sunucuda doğrular", () => {
  const source = readFileSync("supabase/functions/invite-user/index.ts", "utf8");
  assert.match(source, /auth\.getUser\(jwt\)/);
  assert.match(source, /SUPABASE_SECRET_KEYS/);
  assert.match(source, /sb_secret_/);
  assert.match(source, /headers\.set\("apikey"/);
  assert.match(source, /headers\.delete\("Authorization"\)/);
  assert.doesNotMatch(source, /VITE_SUPABASE/);
});

test("liste 20, seçim listesi 100 satır taşır", () => {
  assert.equal(PAGE_SIZE, 20);
  assert.equal(CHOICE_SIZE, 100);
  const list = takePage(Array.from({ length: 21 }, (_, index) => index));
  assert.equal(list.rows.length, 20);
  assert.equal(list.hasMore, true);
  const choices = takePage(
    Array.from({ length: 101 }, (_, index) => index),
    CHOICE_SIZE,
  );
  assert.equal(choices.rows.length, 100);
  assert.equal(choices.hasMore, true);
  const range = pageRange(0, CHOICE_SIZE);
  assert.equal(range.from, 0);
  assert.equal(range.to, 100);
});
