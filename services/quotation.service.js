const User = require("../models/userModel");
const Package = require("../models/packageModel");

/**
 * Fetch client and package data for quotation generation
 */
async function quotationService({ client_id, package_id }) {
  // Fetch client data
  const client = await User.findById(client_id);
  if (!client) {
    throw new Error(`Client with ID ${client_id} not found`);
  }

  // Fetch package data
  const pkg = await Package.findById(package_id);
  if (!pkg) {
    throw new Error(`Package with ID ${package_id} not found`);
  }

  return { client, pkg };
}

module.exports = quotationService;
