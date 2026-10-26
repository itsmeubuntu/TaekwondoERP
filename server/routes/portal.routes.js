const express = require("express");

const router = express.Router();

const controller = require("../controllers/portal.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect);

router.get("/me", controller.getMyPortalData);

module.exports = router;