import { expect, test } from "vitest";
import { telephoneLink } from "./telephone";

test.each([
  ["01632 960 123", "tel:01632960123"],
  ["(01632) 960123", "tel:01632960123"],
  ["+44 1632 960123", "tel:+441632960123"],
  ["+44 (0)1632 960123", "tel:+441632960123"],
  ["01632 960123 ext 4", "tel:01632960123"],
  ["01632 960123 x4", "tel:01632960123"],
  ["01632 960123 / 07700 900123", "tel:01632960123"],
])("%s rings %s", (written, link) => {
  expect(telephoneLink(written)).toBe(link);
});
