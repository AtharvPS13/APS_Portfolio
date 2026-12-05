import assert from "node:assert/strict";
import test from "node:test";
import {
  background,
  data,
  hero,
  navigation,
  projects,
  sections,
} from "../scripts/content.mjs";

for (const quick of [false, true]) {
  test(`${quick ? "Quick View" : "Dashboard"} renders shared projects and valid navigation`, () => {
    const page =
      (quick ? '<header id="overview"></header>' : hero()) +
      projects(quick) +
      background();
    const ids = Array.from(page.matchAll(/\bid="([^"]+)"/g), ([, id]) => id);
    assert.equal(ids.length, new Set(ids).size);
    for (const [, id] of (navigation(quick) + page).matchAll(
      /href="#([^"]+)"/g,
    )) {
      assert.ok(ids.includes(id), id);
    }
    for (const { id } of sections) assert.ok(ids.includes(id), id);
    for (const { id, name, url } of data.projects) {
      assert.ok(ids.includes(id), name);
      assert.ok(page.includes(url), name);
    }
    assert.ok(
      page.includes("Quick Flow") && page.includes("AtharvPS13/use-Flow"),
    );
    assert.equal((page.match(/<tr>/g) ?? []).length, data.rankings.length + 1);
  });
}
