
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`BusPulse server is running at http://localhost:${PORT}`);
});
