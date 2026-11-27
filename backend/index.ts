import { router, json, error, ai } from '@appdeploy/sdk';

const labels = [
  'Healthy-looking leaf',
  'Possible fungal disease symptoms',
  'Possible bacterial disease symptoms',
  'Possible viral disease symptoms',
  'Possible nutrient deficiency',
  'Possible pest damage',
  'Unclear image — retake the photo',
];

export const handler = router({
  'GET /api/_healthcheck': [async () => json({ message: 'Success' })],
  'POST /api/analyse': [
    async ({ body }) => {
      const payload = (body || {}) as { image?: string; mimeType?: string };
      if (
        !payload.image ||
        !payload.mimeType ||
        !payload.mimeType.startsWith('image/')
      ) {
        return error('A valid crop-leaf image is required.', 400);
      }
      try {
        const result = await ai.classify({
          prompt:
            'Assess this crop leaf photo for visible plant-health symptoms. Choose the closest broad category only. Do not claim a specific species or exact disease unless clearly supported. If the photo is not a crop leaf, is blurry, or symptoms cannot be assessed, choose Unclear image — retake the photo. This is an educational screening result, not a professional diagnosis.',
          labels,
          images: [{ data: payload.image, mimeType: payload.mimeType }],
          maxRetries: 1,
          thinkingMode: 'FAST',
        });
        const guidanceByLabel: Record<string, string> = {
          'Healthy-looking leaf':
            'No obvious disease pattern was identified in this photo. Continue monitoring the crop and compare with nearby leaves.',
          'Possible fungal disease symptoms':
            'Some visible features may be consistent with fungal stress. Check several plants and ask a local agricultural extension worker to confirm before choosing a treatment.',
          'Possible bacterial disease symptoms':
            'Some visible features may be consistent with bacterial stress. Avoid handling affected plants unnecessarily and seek local agricultural advice for confirmation.',
          'Possible viral disease symptoms':
            'Some visible features may be consistent with viral stress. Check for similar symptoms across the field and consult an agricultural extension worker.',
          'Possible nutrient deficiency':
            'The leaf may show signs associated with nutrient stress. Check soil conditions and get local soil or extension advice before applying fertiliser.',
          'Possible pest damage':
            'The photo may show signs of pest activity. Inspect both sides of leaves and nearby plants, then seek local integrated pest-management advice.',
          'Unclear image — retake the photo':
            'The image did not provide enough reliable detail. Try a sharp, well-lit photo showing the whole leaf and affected area.',
        };
        return json({
          label: result.label,
          guidance:
            guidanceByLabel[result.label] ||
            'The result is uncertain. Compare with other plants and seek local agricultural advice.',
          note: 'AI screening can be wrong and cannot confirm a disease. Do not apply pesticides or other treatments based only on this result; consult a qualified local agricultural expert.',
        });
      } catch (err) {
        console.error('Crop leaf analysis failed', err);
        return error(
          'Analysis service is temporarily unavailable. Please try again later.',
          502
        );
      }
    },
  ],
});
