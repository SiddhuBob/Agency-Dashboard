const User = require("../models/userModel");
const Package = require("../models/packageModel");

const getClientAndPackage = async ({ client_id, package_id }) => {
  try {
    const client = await User.findById(client_id);
    if (!client) throw new Error("Client not found");

    const pkg = await Package.findById(package_id);
    if (!pkg) throw new Error("Package not found");

    console.log("Client Data:", client);
    console.log("Package Data:", pkg);

    return { client, pkg };
  } catch (error) {
    console.error("Error fetching client or package:", error.message);
    throw error;
  }
};

module.exports = {
  getClientAndPackage, // ✅ Export as an object
};
