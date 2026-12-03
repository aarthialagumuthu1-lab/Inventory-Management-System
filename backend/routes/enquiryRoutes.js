const express = require("express");
const router = express.Router();
const Enquiry = require("../models/Enquiry");

// GET /api/enquiries
router.get("/", async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/enquiries
router.post("/", async (req, res) => {
  try {
    const { companyName, contactName, email, phone, tapeCategory, message } = req.body;
    if (!companyName || !contactName || !email || !message) {
      return res.status(400).json({
        message: "Company name, contact name, email, and message are required",
      });
    }
    const enquiry = await Enquiry.create({
      companyName,
      contactName,
      email,
      phone: phone || "",
      tapeCategory: tapeCategory || "General Automotive Tapes",
      message,
    });
    res.status(201).json({
      message: "Enquiry submitted successfully. Our Motobond sales team will contact you shortly.",
      enquiry,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/enquiries/:id
router.patch("/:id", async (req, res) => {
  try {
    const updated = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Enquiry not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
