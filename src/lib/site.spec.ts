import { describe, expect, it } from "vitest";
import { jsonLdScript, STRUCTURED_DATA } from "./site";

const PATTERN = /^<script type="application\/ld\+json">(.*)<\/script>$/s;

describe("jsonLdScript", () => {
  it("wraps the data in a JSON-LD script that parses back to the same data", () => {
    const match = PATTERN.exec(jsonLdScript(STRUCTURED_DATA));

    expect(match).not.toBeNull();
    expect(JSON.parse(match![1])).toEqual(STRUCTURED_DATA);
  });

  it("escapes `<` so values cannot close the script tag", () => {
    const html = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    const match = PATTERN.exec(html);

    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(JSON.parse(match![1])).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
