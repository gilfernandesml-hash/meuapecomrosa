import test from "node:test";
import assert from "node:assert/strict";
import { canAccessAdminPath, hasAdminCapability, isAdminRole } from "../src/lib/auth/permissions";

test("editor básico acessa somente painel e gestão de imóveis", () => {
  assert.equal(isAdminRole("editor"), true);
  assert.equal(hasAdminCapability("editor", "view_dashboard"), true);
  assert.equal(hasAdminCapability("editor", "manage_properties"), true);
  assert.equal(hasAdminCapability("editor", "manage_site"), false);

  for (const path of ["/admin", "/admin/imoveis", "/admin/imoveis/novo", "/admin/imoveis/id/editar"]) {
    assert.equal(canAccessAdminPath("editor", path), true, path);
  }
  for (const path of ["/admin/leads", "/admin/configuracoes", "/admin/seo", "/admin/banners", "/admin/blog", "/admin/bairros", "/admin/status", "/admin/imoveis-falso"]) {
    assert.equal(canAccessAdminPath("editor", path), false, path);
  }
});

test("administrador mantém todas as capacidades e rotas", () => {
  assert.equal(hasAdminCapability("admin", "manage_site"), true);
  assert.equal(canAccessAdminPath("admin", "/admin/status"), true);
  assert.equal(isAdminRole("authenticated"), false);
});
