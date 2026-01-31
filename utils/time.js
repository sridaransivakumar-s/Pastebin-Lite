export function getNow(req) {
  if (process.env.TEST_MODE === "1") {
    const header = req.headers["x-test-now-ms"];
    if (header && !isNaN(Number(header))) {
      return Number(header);
    }
  }
  return Date.now();
}
