import express from "express"
import { uploadResumeHandler, getFilesHandler } from "../controllers/resume.controller.js";
import { uploadResume } from "../config/multer.js";

const fileRouter = express.Router();

fileRouter.post("/upload-resume", uploadResume.single("resume"), uploadResumeHandler);
fileRouter.get("/files", getFilesHandler);

export default fileRouter;