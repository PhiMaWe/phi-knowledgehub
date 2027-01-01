/* eslint-env jest, node */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const CONVERTER = path.resolve(
  __dirname,
  "../../../processSingleFile/convert/asOfficeMime.js"
);
const MARKER = "RESULT:";

// officeparser loads its modules with import(), which Jest cannot run without
// an experimental flag, so the converter runs in its own Node process.
const SCRIPT = `
  const [converter, fullFilePath, filename] = process.argv.slice(1);
  require(converter)({ fullFilePath, filename, options: { parseOnly: true } })
    .then((result) => console.log("${MARKER}" + JSON.stringify(result)));
`;

let dir;
beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "asOffice-"));
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

// The converter deletes its input, so it always gets a copy.
function convert(filename, bytes) {
  const fullFilePath = path.join(dir, filename);
  fs.writeFileSync(fullFilePath, bytes);
  const output = execFileSync(
    process.execPath,
    ["-e", SCRIPT, CONVERTER, fullFilePath, filename],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      env: { ...process.env, NODE_ENV: "production", STORAGE_DIR: dir },
    }
  );
  const line = output.split("\n").find((l) => l.startsWith(MARKER));
  return { result: JSON.parse(line.slice(MARKER.length)), fullFilePath };
}

describe("asOfficeMime", () => {
  it.each(["sample.pptx", "sample.odt"])(
    "extracts the text from %s",
    (filename) => {
      const bytes = fs.readFileSync(path.join(__dirname, filename));
      const { result } = convert(filename, bytes);
      expect(result.success).toBe(true);
      expect(result.documents[0].pageContent).toBe(
        "Hello slide\nGrüße aus Köln"
      );
    }
  );

  it("returns a failure for a corrupt file and removes it", () => {
    const { result, fullFilePath } = convert("broken.pptx", "not a zip");
    expect(result).toEqual({
      success: false,
      reason: "No text content found in broken.pptx.",
      documents: [],
    });
    expect(fs.existsSync(fullFilePath)).toBe(false);
  });
});
