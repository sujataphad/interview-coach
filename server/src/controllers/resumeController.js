import { PDFParse } from 'pdf-parse';
import { generateWithRetry } from '../config/gemini.js';
import { RESUME_PARSER_PROMPT } from '../services/llmPrompts.js';

export const parseResume = async (req, res) => {
  let parser;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF resume file.' });
    }

    // 1. Extract raw text using pdf-parse v2 API
    parser = new PDFParse({ data: req.file.buffer });
    const pdfData = await parser.getText();
    const rawText = pdfData.text?.trim();

    if (!rawText) {
      return res.status(400).json({ error: 'Could not extract text from this PDF.' });
    }

    // 2. Call Gemini API for structured JSON output
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: RESUME_PARSER_PROMPT(rawText),
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsedProfile = JSON.parse(response.text);

    return res.status(200).json({
      success: true,
      data: parsedProfile,
    });
  } catch (error) {
    console.error('Resume parse error:', error);
    return res.status(500).json({
      error: 'Failed to parse resume.',
      details: error.message,
    });
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
};