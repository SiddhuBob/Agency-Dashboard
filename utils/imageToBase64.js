const fs = require("fs");
const path = require("path");

module.exports = (imagePath) => {
  const absolutePath = path.join(__dirname, imagePath);
  const image = fs.readFileSync(absolutePath);
  return `data:image/png;base64,${image.toString("base64")}`;
};
