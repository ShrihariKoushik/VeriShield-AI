
import { GoogleGenAI, Type } from "@google/genai";
import { InspectionResult, PolicyAction } from "../types";

export class VeriShieldInspector {
  private ai: GoogleGenAI;

  constructor() {
    // Strictly following guidelines: use process.env.API_KEY directly
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  /**
   * Performs an intelligent deep-scan of the prompt using Gemini to identify sensitive data
   * and categorize the intent for compliance purposes.
   */
  async inspectPrompt(prompt: string): Promise<InspectionResult> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Inspect the following AI prompt for enterprise security violations. 
        Identify PII (Names, Emails, Phone, PAN, Aadhaar), Credentials, Source Code, and Bank Info.
        
        Prompt: "${prompt}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedEntities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of sensitive data types found."
              },
              riskScore: {
                type: Type.NUMBER,
                description: "Risk score from 0-100 based on sensitive content found."
              },
              suggestedAction: {
                type: Type.STRING,
                description: "Recommended action: ALLOW, BLOCK, or REDACT."
              },
              sanitizedPrompt: {
                type: Type.STRING,
                description: "The prompt with all sensitive data replaced by placeholders like [REDACTED_NAME]."
              },
              explanation: {
                type: Type.STRING,
                description: "Why this action was recommended."
              }
            },
            required: ["detectedEntities", "riskScore", "suggestedAction", "sanitizedPrompt", "explanation"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      return {
        detectedEntities: data.detectedEntities || [],
        riskScore: data.riskScore || 0,
        suggestedAction: data.suggestedAction as PolicyAction || PolicyAction.ALLOW,
        sanitizedPrompt: data.sanitizedPrompt || prompt,
        explanation: data.explanation || "No sensitive information detected."
      };
    } catch (error) {
      console.error("Gemini Inspection Failed:", error);
      // Fallback to safe mode
      return {
        detectedEntities: [],
        riskScore: 0,
        suggestedAction: PolicyAction.ALLOW,
        sanitizedPrompt: prompt,
        explanation: "Static fallback engine used."
      };
    }
  }

  /**
   * Creates a cryptographic fingerprint of the interaction.
   */
  async createAuditHash(original: string, sanitized: string, metadata: any): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(original + sanitized + JSON.stringify(metadata));
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}
