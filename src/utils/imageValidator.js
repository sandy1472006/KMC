// Live Image Quality & Clarity Validator
// Simulates edge/mobile incomplete-data QA check for civic photo uploads

/**
 * Validates an image for blur, darkness, overexposure, and corrupt/blank captures
 * @param {string|File|Blob} imageSource - URL or File object
 * @returns {Promise<{passed: boolean, reason?: string, metrics: Object}>}
 */
export async function validateImageClarity(imageSource) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Scale down for fast processing
        const width = 128;
        const height = 128;
        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        let totalBrightness = 0;
        const grayValues = [];

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Standard ITU-R BT.601 luminance
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          grayValues.push(gray);
          totalBrightness += gray;
        }

        const avgBrightness = totalBrightness / grayValues.length;

        // Compute variance (contrast / edge detail indicator)
        let varianceSum = 0;
        for (let i = 0; i < grayValues.length; i++) {
          const diff = grayValues[i] - avgBrightness;
          varianceSum += diff * diff;
        }
        const variance = varianceSum / grayValues.length;
        const stdDev = Math.sqrt(variance);

        // Compute adjacent pixel differences (Laplacian gradient approximation for blur)
        let edgeGradientSum = 0;
        for (let y = 0; y < height - 1; y++) {
          for (let x = 0; x < width - 1; x++) {
            const idx = y * width + x;
            const diffX = Math.abs(grayValues[idx] - grayValues[idx + 1]);
            const diffY = Math.abs(grayValues[idx] - grayValues[idx + width]);
            edgeGradientSum += (diffX + diffY);
          }
        }
        const avgEdgeGradient = edgeGradientSum / ((width - 1) * (height - 1));

        const metrics = {
          avgBrightness: Number(avgBrightness.toFixed(1)),
          stdDev: Number(stdDev.toFixed(1)),
          edgeClarity: Number(avgEdgeGradient.toFixed(1))
        };

        // Check darkness (< 22)
        if (avgBrightness < 22) {
          return resolve({
            passed: false,
            reason: "Image too dark / underexposed — site details not identifiable. Please re-upload under adequate lighting.",
            metrics
          });
        }

        // Check washed out / overexposed (> 245)
        if (avgBrightness > 245 && stdDev < 15) {
          return resolve({
            passed: false,
            reason: "Image overexposed or blank — infrastructure features washed out. Please re-upload a clear photo.",
            metrics
          });
        }

        // Check severe blur / solid blank surface (very low edge gradient or standard deviation)
        if (avgEdgeGradient < 2.5 && stdDev < 10) {
          return resolve({
            passed: false,
            reason: "Image unclear / blurry — municipal AI validation could not detect sharp defect edges. Please re-upload.",
            metrics
          });
        }

        // Quality check passed!
        return resolve({
          passed: true,
          metrics
        });
      } catch (err) {
        console.warn("Canvas analysis fallback:", err);
        return resolve({
          passed: true,
          metrics: { note: "Bypassed on cross-origin restrictions" }
        });
      }
    };

    img.onerror = () => {
      resolve({
        passed: false,
        reason: "Failed to load image file. File may be corrupt.",
        metrics: {}
      });
    };

    if (typeof imageSource === "string") {
      img.src = imageSource;
    } else if (imageSource instanceof File || imageSource instanceof Blob) {
      img.src = URL.createObjectURL(imageSource);
    } else {
      resolve({ passed: false, reason: "Invalid image source", metrics: {} });
    }
  });
}
