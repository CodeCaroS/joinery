// The Python the tests run: JOINERY_PYTHON picks the interpreter, e.g. of a virtual environment. On Windows the
// command is python.
export const python = () => process.env.JOINERY_PYTHON ?? (process.platform === "win32" ? "python" : "python3");
