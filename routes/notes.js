import express from "express";
import Note from "../models/note.js";
import { auth } from "../middleware/authmiddleware.js";

const router = express.Router();

// 🟢 Create a new note
router.post("/", auth, async (req, res) => {
  try {
    console.log("📩 Received body:", req.body);
    console.log("👤 User:", req.user);

    if (!req.body.content || !req.user?.id) {
      return res.status(400).json({ message: "Missing note content or user" });
    }

    const note = new Note({
      userId: req.user.id,
      content: req.body.content,
    });

    const savedNote = await note.save();
    const allNotes = await Note.find({ userId: req.user.id });

    res.status(201).json({
      message: "Note created successfully",
      note: savedNote,
      notes: allNotes,
    });
  } catch (err) {
    console.error("❌ Error creating note:", err);
    res.status(500).json({
      message: "Failed to create note",
      error: err.message,
    });
  }
});

// 🟢 Get all notes of logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user.id });
    res.json({ success: true, notes });
  } catch (err) {
    console.error("❌ Error fetching notes:", err);
    res.status(500).json({ success: false, message: "Error fetching notes" });
  }
});

// 🟠 Update a note
router.put("/:id", auth, async (req, res) => {
  try {
    const updated = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { content: req.body.content },
      { new: true }
    );

    if (!updated)
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });

    const allNotes = await Note.find({ userId: req.user.id });
    res.json({
      success: true,
      message: "Note updated successfully",
      note: updated,
      notes: allNotes,
    });
  } catch (err) {
    console.error("❌ Error updating note:", err);
    res.status(500).json({ success: false, message: "Failed to update note" });
  }
});

// 🔴 Delete a note
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted)
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });

    const allNotes = await Note.find({ userId: req.user.id });
    res.json({
      success: true,
      message: "Note deleted successfully",
      notes: allNotes,
    });
  } catch (err) {
    console.error("❌ Error deleting note:", err);
    res.status(500).json({ success: false, message: "Failed to delete note" });
  }
});

export default router;
