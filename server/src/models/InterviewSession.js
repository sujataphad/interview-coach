import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema(
  {
    candidateName: { type: String, required: true },
    targetRole: { type: String, required: true },
    comfortLevel: { type: Number, enum: [1, 2, 3], default: 1 },
    transcript: [
      {
        question: String,
        userAnswer: String,
        aiObservation: String,
        betterAnswer: String,
      },
    ],
    report: {
      overallScore: Number,
      clarityScore: Number,
      structureScore: Number,
      summary: String,
      strengths: [String],
      weaknesses: [String],
      improvementsNeeded: [
        {
          area: String,
          actionStep: String,
        },
      ],
      betterVersions: [
        {
          question: String,
          original: String,
          improved: String,
          reason: String,
        },
      ],
    },
  },
  { timestamps: true }
);

export const InterviewSession = mongoose.model(
  'InterviewSession',
  interviewSessionSchema
);