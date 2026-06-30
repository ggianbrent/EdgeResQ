import { decodeHexPayload } from "./src/utils/tokenizer.ts";

const mockHexPayload = "0404000B000000000000000000000000000000000000000000";

try {
  const result = decodeHexPayload(mockHexPayload);
  console.log("Decoding successful:");
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Decoding failed:", error);
}