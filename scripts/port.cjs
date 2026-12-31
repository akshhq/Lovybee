const port = process.env.PORT;
if (!/^[1-9][0-9]{3,4}$/.test(port || "") || Number(port) < 1024 || Number(port) > 65535) {
  throw Error("Set PORT to the assigned unprivileged CloudPanel app port");
}
module.exports = port;
