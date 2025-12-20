const express = require("express");
const router = express.Router();

const {
    createOnboardClient,
    getOnboardClients,
    getOnboardClientById,
    updateOnboardClient,
    deleteOnboardClient
} = require("../controllers/onboardClientController");

router.post("/", createOnboardClient);
router.get("/", getOnboardClients);
router.get("/:id", getOnboardClientById);
router.put("/:id", updateOnboardClient);
router.delete("/:id", deleteOnboardClient);

module.exports = router;
