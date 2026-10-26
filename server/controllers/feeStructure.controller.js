const FeeStructure = require("../models/feeStructure");

const BELT_ORDER = [
  "White",
  "Yellow",
  "Yellow-Green",
  "Green",
  "Green-Blue",
  "Blue",
  "Blue-Red",
  "Red",
  "Red-Black",
  "Black",
];

// =========================
// Get the fee structure for all belts. Belts with no saved
// structure yet are returned with zeroed fees so the admin UI
// can show all 10 rows and let them fill them in.
// =========================
exports.getFeeStructures = async (req, res) => {
  try {
    const saved = await FeeStructure.find();

    const byBelt = {};
    saved.forEach((s) => {
      byBelt[s.belt] = s;
    });

    const structures = BELT_ORDER.map((belt) => {
      return (
        byBelt[belt] || {
          belt,
          admissionFee: 0,
          monthlyFee: 0,
          examFee: 0,
        }
      );
    });

    res.status(200).json({
      success: true,
      structures,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Admin only: create or update the fee structure for one belt.
// =========================
exports.upsertFeeStructure = async (req, res) => {
  try {
    const { belt } = req.params;
    const { admissionFee, monthlyFee, examFee } = req.body;

    if (!BELT_ORDER.includes(belt)) {
      return res.status(400).json({
        success: false,
        message: "Invalid belt",
      });
    }

    const structure = await FeeStructure.findOneAndUpdate(
      { belt },
      {
        belt,
        admissionFee: admissionFee || 0,
        monthlyFee: monthlyFee || 0,
        examFee: examFee || 0,
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      structure,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports.BELT_ORDER = BELT_ORDER;