function indianTimestamp() {
  return new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: false
  });
}

for (const method of ["log", "info", "warn", "error"]) {
  const original = console[method].bind(console);

  console[method] = (...args) => {
    original(`[${indianTimestamp()} IST]`, ...args);
  };
}
