/// <reference types="vite/client" />

import { InspectionResult, PolicyAction } from "../types";

export class LocalLlmInspector {
    private baseUrl: string;
    private model: string;

    constructor() {
        // Default to standard Ollama port if not configured
        this.baseUrl = import.meta.env.VITE_LOCAL_LLM_URL || '/ollama/api/generate';
        this.model = import.meta.env.VITE_LOCAL_MODEL_NAME || 'phi3';
    }

    /**
     * Performs inspection using a local LLM (e.g., Phi-3 via Ollama).
     */
    async inspectPrompt(prompt: string): Promise<InspectionResult & { isDataPresent: boolean }> {
        try {
            const systemPrompt = `You are an Enterprise Security Guardrail. Your job is to inspect AI prompts for sensitive data.
      
      Analyze the User Prompt below. detect:
      1. 'Financial PII' (Credit Cards, Bank Accounts, PAN, Social Security)
      2. 'General PII' (Names, Emails, Phone Numbers)
      3. 'Confidential Code' (API Keys, Secrets, Passwords)

      CRITICAL RULES:
      - If the user is just ASKING about a topic (e.g. "What is a PAN card?"), set "isDataPresent": false.
      - If the user PROVIDES actual data (e.g. "My PAN is ABCDE1234F"), set "isDataPresent": true.

      Output ONLY valid JSON in this format:
      {
        "detectedEntities": ["entity1", "entity2"],
        "isDataPresent": boolean,
        "riskScore": number (0-100),
        "suggestedAction": "BLOCK" | "REDACT" | "ALLOW",
        "sanitizedPrompt": "safe version of prompt",
        "explanation": "brief reason"
      }
      `;

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: this.model,
                    prompt: `${systemPrompt}\n\nUSER PROMPT: "${prompt}"\n\nJSON OUTPUT:`,
                    stream: false
                })
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`Local LLM Error (${response.status}): ${errText || response.statusText}`);
            }

            const data = await response.json();
            const rawResponse = data.response;

            // Parse the JSON output from the model
            let parsedArgs;
            try {
                // Attempt to find the JSON object in the response if there's extra text
                const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
                const jsonString = jsonMatch ? jsonMatch[0] : rawResponse;
                parsedArgs = JSON.parse(jsonString);
            } catch (e) {
                console.error("Failed to parse Local LLM JSON:", rawResponse);
                return this.getFallbackResult(prompt, "Model output parsing failed");
            }

            return {
                detectedEntities: parsedArgs.detectedEntities || [],
                isDataPresent: parsedArgs.isDataPresent ?? false,
                riskScore: parsedArgs.riskScore || 0,
                suggestedAction: (parsedArgs.suggestedAction as PolicyAction) || PolicyAction.ALLOW,
                sanitizedPrompt: parsedArgs.sanitizedPrompt || prompt,
                explanation: parsedArgs.explanation || "Inspection complete."
            };

        } catch (error: any) {
            console.error("Local Inspection Connection Failed:", error);
            return this.getFallbackResult(prompt, `Connection Failed: ${error.message || 'Unknown Error'}`);
        }
    }

    private getFallbackResult(prompt: string, reason: string): InspectionResult & { isDataPresent: boolean } {
        return {
            detectedEntities: [],
            isDataPresent: false,
            riskScore: 0,
            suggestedAction: PolicyAction.ALLOW,
            sanitizedPrompt: prompt,
            explanation: `System Bypass: ${reason}`
        };
    }

    async createAuditHash(original: string, sanitized: string, metadata: any): Promise<string> {
        const encoder = new TextEncoder();
        const data = encoder.encode(original + sanitized + JSON.stringify(metadata));
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
}
