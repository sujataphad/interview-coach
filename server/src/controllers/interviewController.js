import { generateWithRetry } from '../config/gemini.js';
import { THINKING_DECODER_PROMPT, INTERVIEW_REPORT_PROMPT } from '../services/llmPrompts.js';
import { InterviewSession } from '../models/InterviewSession.js';

export const handleInterviewTurn = async (req, res) => {
  try {
    const { resumeProfile, currentQuestion, userAnswer, followUpCount = 0 } = req.body;

    if (!resumeProfile || !currentQuestion || !userAnswer?.trim()) {
      return res.status(400).json({
        error: 'resumeProfile, currentQuestion, and userAnswer are required.',
      });
    }

    const response = await generateWithRetry({
      model: 'gemini-3.5-flash-lite',
      contents: THINKING_DECODER_PROMPT({
        resumeProfile,
        currentQuestion,
        userAnswer,
        followUpCount,
      }),
      config: {
        responseMimeType: 'application/json',
      },
    });

    const result = JSON.parse(response.text);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Interview turn error:', error);
    return res.status(500).json({
      error: 'Failed to process interview turn.',
      details: error.message,
    });
  }
};

export const generateInterviewReport = async (req, res) => {
  try {
    const { resumeProfile, transcript } = req.body;

    if (!resumeProfile || !Array.isArray(transcript) || transcript.length === 0) {
      return res.status(400).json({
        error: 'resumeProfile and a non-empty transcript array are required.',
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: INTERVIEW_REPORT_PROMPT({ resumeProfile, transcript }),
      config: {
        responseMimeType: 'application/json',
      },
    });

    const report = JSON.parse(response.text);

    const { comfortLevel = 1 } = req.body;

const savedSession = await InterviewSession.create({
  candidateName: resumeProfile.candidateName || 'Candidate',
  targetRole: resumeProfile.targetRole || 'Developer',
  comfortLevel,
  transcript,
  report,
});

return res.status(200).json({
  success: true,
  sessionId: savedSession._id,
  data: report,
});

  } catch (error) {
    console.error('Report generation error:', error);
    return res.status(500).json({
      error: 'Failed to generate interview report.',
      details: error.message,
    });
  }
};

export const getSessions = async (req, res) => {
  try {
    const sessions = await InterviewSession.find()
      .sort({ createdAt: -1 })
      .select('candidateName targetRole comfortLevel report.overallScore report.clarityScore report.structureScore createdAt')
      .limit(20);

    return res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    console.error('Fetch sessions error:', error);
    return res.status(500).json({
      error: 'Failed to fetch interview history.',
      details: error.message,
    });
  }
};