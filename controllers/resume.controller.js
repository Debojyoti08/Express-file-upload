import { PrismaClient } from "@prisma/client";
import { serializeBigInt } from "../utils/serialize.js";

const prisma = new PrismaClient();

export const uploadResumeHandler = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "File required" });
    }

    const data = await prisma.files.create({
      data: {
        resume_url: `/public/resumes/${file.filename}`,
        resume_file_name: file.originalname,
        resume_file_size: file.size, // stays BigInt in DB
        resume_content_type: file.mimetype
      }
    });

    // ✅ serialize before sending response
    const safeData = serializeBigInt(data);

    res.json({
      message: "Resume uploaded successfully",
      data: safeData
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getFilesHandler = async (req, res) => {
  try {
    const files = await prisma.files.findMany({
      orderBy: { id: "desc" }
    });
    res.json({ data: serializeBigInt(files) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};