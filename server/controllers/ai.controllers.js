import { GoogleGenerativeAI } from "@google/generative-ai";
import Job from "../models/job.model.js";

export const analyzeJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    // 1. Find the Job
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // 2. Validation: Do we have a JD?
    if (!job.jobDescription) {
      return res
        .status(400)
        .json({ message: "Please add a Job Description first." });
    }

    // 3. Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    // 4. The Prompt (The most important part)
    // NOTE: Later we will fetch the User's Resume from the DB.
    // For now, we hardcode a "Test Resume" to verify the logic.
    const user = await User.findById(req.user._id);
    const userResume = user.resumeText || "User has not provided a resume.";

    const prompt = `
      Act as an expert Technical Recruiter and ATS (Applicant Tracking System) optimizer.
      
      TARGET JOB DESCRIPTION:
      "${job.jobDescription}"
      
      CANDIDATE RESUME:
      "${userResume}"
      
      TASK:
      Analyze the match between the resume and the job description. 
      Identify critical gaps that would cause an automatic rejection.
      
      OUTPUT INSTRUCTIONS:
      Return a JSON object ONLY. No markdown, no explanations outside the JSON.
      Structure:
      {
        "matchScore": (integer 0-100),
        "missingKeywords": ["keyword1", "keyword2", "keyword3"], (List top 5 technical skills found in JD but missing in Resume),
        "tips": "One specific, actionable sentence on how to improve the resume for this specific role. Mention exactly where to add the missing keywords."
      }
    `;

    // 5. Ask AI
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // 6. Clean and Parse JSON
    // Sometimes AI adds markdown like \`\`\`json ... \`\`\`. We strip it.
    const cleanedText = text.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(cleanedText);

    // 7. Save to Database
    job.aiAnalysis = analysis;
    await job.save();

    res.status(200).json({ success: true, analysis });
  } catch (error) {
    console.error("AI Error:", error);
    res
      .status(500)
      .json({ message: "AI Analysis failed", error: error.message });
  }
};
