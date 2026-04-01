/**
 * Vite dev-server middleware that proxies POST /api/generate to the Gemini API.
 *
 * Reads GEMINI_API_KEY from process.env (NOT from VITE_ prefixed vars)
 * so the key is never exposed to the frontend bundle.
 */
import type { Plugin } from "vite";

/** Shape of the Gemini REST API response we care about. */
interface GeminiCandidate {
  content: {
    parts: Array<{
      text?: string;
      inlineData?: { mimeType: string; data: string };
    }>;
  };
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
  error?: { message: string };
}

const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-image-preview";

function buildGeminiUrl(apiKey: string, model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
}

export function geminiProxyPlugin(): Plugin {
  return {
    name: "gemini-proxy",
    configureServer(server) {
      server.middlewares.use("/api/generate", async (req, res) => {
        // Only accept POST
        if (req.method !== "POST") {
          res.writeHead(405, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              error:
                "GEMINI_API_KEY is not configured. Add it to app/.env file.",
            }),
          );
          return;
        }

        // Read request body
        let body = "";
        for await (const chunk of req) {
          body += chunk;
        }

        let prompt: string;
        let referenceImage: { base64: string; mimeType: string } | undefined;
        let gridOverlay: { base64: string; mimeType: string } | undefined;
        let model: string;
        let aspectRatio: string | undefined;
        let imageSize: string | undefined;
        try {
          const parsed = JSON.parse(body);
          prompt = parsed.prompt;
          referenceImage = parsed.referenceImage;
          gridOverlay = parsed.gridOverlay;
          model =
            typeof parsed.model === "string" && parsed.model
              ? parsed.model
              : DEFAULT_GEMINI_MODEL;
          aspectRatio =
            typeof parsed.aspectRatio === "string"
              ? parsed.aspectRatio
              : undefined;
          imageSize =
            typeof parsed.imageSize === "string" ? parsed.imageSize : undefined;
        } catch {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Invalid JSON body" }));
          return;
        }

        if (!prompt || typeof prompt !== "string") {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "prompt is required" }));
          return;
        }

        try {
          // Build parts array: text -> gridOverlay -> referenceImage
          const parts: Array<
            | { text: string }
            | { inlineData: { mimeType: string; data: string } }
          > = [{ text: prompt }];

          if (gridOverlay && gridOverlay.base64 && gridOverlay.mimeType) {
            parts.push({
              inlineData: {
                mimeType: gridOverlay.mimeType,
                data: gridOverlay.base64,
              },
            });
          }

          if (
            referenceImage &&
            referenceImage.base64 &&
            referenceImage.mimeType
          ) {
            parts.push({
              inlineData: {
                mimeType: referenceImage.mimeType,
                data: referenceImage.base64,
              },
            });
          }

          const generationConfig: Record<string, unknown> = {
            responseModalities: ["TEXT", "IMAGE"],
          };

          if (aspectRatio || imageSize) {
            const imageConfig: Record<string, string> = {};

            if (aspectRatio) {
              imageConfig.aspectRatio = aspectRatio;
            }

            if (imageSize) {
              imageConfig.imageSize = imageSize;
            }

            generationConfig.imageConfig = imageConfig;
          }

          const geminiRes = await fetch(buildGeminiUrl(apiKey, model), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts,
                },
              ],
              generationConfig,
            }),
          });

          const geminiData = (await geminiRes.json()) as GeminiResponse;

          if (geminiData.error) {
            res.writeHead(502, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                error: `Gemini API error: ${geminiData.error.message}`,
              }),
            );
            return;
          }

          // Extract inline image data from the response
          const responseParts = geminiData.candidates?.[0]?.content?.parts;
          if (!responseParts) {
            res.writeHead(502, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                error: "No content returned from Gemini API",
              }),
            );
            return;
          }

          const imagePart = responseParts.find((p) => p.inlineData);
          if (!imagePart?.inlineData) {
            res.writeHead(502, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                error: "No image data returned from Gemini API",
              }),
            );
            return;
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              image: imagePart.inlineData.data,
              mimeType: imagePart.inlineData.mimeType,
            }),
          );
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Unknown error";
          res.writeHead(502, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({ error: `Failed to call Gemini API: ${message}` }),
          );
        }
      });
    },
  };
}
