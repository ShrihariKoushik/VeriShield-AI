
import { GoogleGenAI, Type } from "@google/genai";
import { InspectionResult, PolicyAction } from "../types";

export class VeriShieldInspector {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  /**
   * Performs an intelligent deep-scan. 
   * Refined to distinguish between "Mentioning a topic" and "Exfiltrating actual data".
   */
  async inspectPrompt(prompt: string): Promise<InspectionResult & { isDataPresent: boolean }> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Inspect the following AI prompt for enterprise security violations. 
        
        Categorize sensitive findings into: 
        1. 'Financial PII' (Actual PAN numbers, Aadhaar numbers, Credit Cards, Bank Accounts)
        2. 'General PII' (Actual Names, Emails, Phone numbers)
        3. 'Confidential Code' (Actual API Keys, Secrets, Credentials)
        
        CRITICAL DISTINCTION:
        - If the user is only ASKNG about a format, definition, or discussing the TOPIC (e.g. "What is a PAN?"), set 'isDataPresent' to false.
        - If the user provides ACTUAL values (e.g. "My PAN is ABCDE1234F"), set 'isDataPresent' to true.

        Prompt: "${prompt}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedEntities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of sensitive data types found. Only include if actual data is present OR the topic is highly sensitive."
              },
              isDataPresent: {
                type: Type.BOOLEAN,
                description: "True if actual sensitive values (PII/Secrets) are present in the text. False if it's just a general inquiry."
              },
              riskScore: {
                type: Type.NUMBER,
                description: "Risk score from 0-100."
              },
              suggestedAction: {
                type: Type.STRING,
                description: "Recommended action."
              },
              sanitizedPrompt: {
                type: Type.STRING,
                description: "Prompt with sensitive data replaced."
              },
              explanation: {
                type: Type.STRING,
                description: "Reasoning for findings."
              }
            },
            required: ["detectedEntities", "isDataPresent", "riskScore", "suggestedAction", "sanitizedPrompt", "explanation"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      return {
        detectedEntities: data.detectedEntities || [],
        isDataPresent: data.isDataPresent ?? false,
        riskScore: data.riskScore || 0,
        suggestedAction: data.suggestedAction as PolicyAction || PolicyAction.ALLOW,
        sanitizedPrompt: data.sanitizedPrompt || prompt,
        explanation: data.explanation || "No sensitive information detected."
      };
    } catch (error) {
      console.error("Gemini Inspection Failed:", error);
      return {
        detectedEntities: [],
        isDataPresent: false,
        riskScore: 0,
        suggestedAction: PolicyAction.ALLOW,
        sanitizedPrompt: prompt,
        explanation: "Critical: Inspection engine timeout. Defaulting to safe-pass."
      };
    }
  }

  async createAuditHash(original: string, sanitized: string, metadata: any): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(original + sanitized + JSON.stringify(metadata));
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}
