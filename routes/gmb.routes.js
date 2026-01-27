const express = require("express");
const router = express.Router();
const gmbController = require("../controllers/gmb.controller");

router.get(
  "/autocomplete",
  gmbController.searchGMB
);


module.exports = router;
