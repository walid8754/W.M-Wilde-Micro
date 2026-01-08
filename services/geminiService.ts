
import { GoogleGenAI, Type } from "@google/genai";
import { WifiCredentials, SecurityReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseWifiFromImage = async (base64Image: string): Promise<WifiCredentials | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image
              }
            },
            {
              text: "Analyze this image for a WiFi HUD interface. Extract SSID, Password, and Security Type. Return only the JSON."
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ssid: { type: Type.STRING },
            password: { type: Type.STRING },
            securityType: { type: Type.STRING },
            rawText: { type: Type.STRING }
          },
          required: ["ssid"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as WifiCredentials;
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    return null;
  }
};

export const auditNetworkSecurity = async (creds: WifiCredentials): Promise<SecurityReport> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Audit this network for a futuristic HUD: SSID "${creds.ssid}", PWD "${creds.password || 'None'}", ENC "${creds.securityType}". 
      Assign a "Network DNA" (unique 16-char hex). Predict local interference sources (e.g., microwave, cosmic noise). Score 0-100.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            networkDNA: { type: Type.STRING },
            interferenceLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
            interferenceSources: { type: Type.ARRAY, items: { type: Type.STRING } },
            vulnerabilities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
                },
                required: ["title", "description", "severity"]
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["score", "networkDNA", "vulnerabilities", "recommendations"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as SecurityReport;
  } catch (error) {
    console.error("Security Audit Error:", error);
    return {
      score: 50,
      networkDNA: "ERROR_UNKN_0XFF",
      interferenceLevel: 'Moderate',
      interferenceSources: ['External Noise'],
      vulnerabilities: [{ title: "Audit Link Fail", description: "Cosmic interference blocked the audit.", severity: "Medium" }],
      recommendations: ["Retry scan in still environment"]
    };
  }
};
