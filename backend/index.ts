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

const localized: Record<string, Record<string, { label: string; guidance: string }>> = {
  am: {
    'Healthy-looking leaf': { label: 'ጤናማ የሚመስል ቅጠል', guidance: 'በዚህ ፎቶ ግልጽ የበሽታ ምልክት አልታየም። ሰብሉን ይከታተሉና ከአቅራቢያ ቅጠሎች ጋር ያወዳድሩ።' },
    'Possible fungal disease symptoms': { label: 'ሊሆኑ የሚችሉ የፈንገስ በሽታ ምልክቶች', guidance: 'የሚታዩት ምልክቶች ከፈንገስ ጉዳት ጋር ሊዛመዱ ይችላሉ። ሕክምና ከመምረጥዎ በፊት የአካባቢ የግብርና ባለሙያ ያማክሩ።' },
    'Possible bacterial disease symptoms': { label: 'ሊሆኑ የሚችሉ የባክቴሪያ በሽታ ምልክቶች', guidance: 'የሚታዩት ምልክቶች ከባክቴሪያ ጉዳት ጋር ሊዛመዱ ይችላሉ። ማረጋገጫ ለማግኘት የግብርና ባለሙያ ያማክሩ።' },
    'Possible viral disease symptoms': { label: 'ሊሆኑ የሚችሉ የቫይረስ በሽታ ምልክቶች', guidance: 'ቅጠሉ ከቫይረስ ጉዳት ጋር የሚዛመዱ ምልክቶች ሊኖሩት ይችላሉ። ሰብሉን ይመልከቱና የግብርና ባለሙያ ያማክሩ።' },
    'Possible nutrient deficiency': { label: 'ሊሆን የሚችል የንጥረ ነገር እጥረት', guidance: 'ቅጠሉ የንጥረ ነገር እጥረት ምልክት ሊያሳይ ይችላል። ማዳበሪያ ከመጨመርዎ በፊት የአፈር ሁኔታን ያረጋግጡ።' },
    'Possible pest damage': { label: 'ሊሆን የሚችል የተባይ ጉዳት', guidance: 'ፎቶው የተባይ ጉዳት ምልክት ሊያሳይ ይችላል። የቅጠሉን ሁለቱንም ገጽታዎች ይመርምሩና የአካባቢ ምክር ያግኙ።' },
    'Unclear image — retake the photo': { label: 'ግልጽ ያልሆነ ምስል — ፎቶውን እንደገና ያንሱ', guidance: 'ምስሉ በቂ ግልጽ አልነበረም። ሙሉ ቅጠሉንና የተጎዳውን ክፍል በብርሃን ያንሱ።' },
  },
  om: {
    'Healthy-looking leaf': { label: 'Baala fayya qabeessa fakkaatu', guidance: 'Suuraa kana keessatti mallattoon dhukkubaa ifa ta’e hin mul’anne. Midhaan hordofaa, baala biroo wajjinis wal bira qabaa.' },
    'Possible fungal disease symptoms': { label: 'Mallattoolee dhukkuba fangasii ta’uu danda’an', guidance: 'Mallattooleen mul’atan miidhaa fangasiitiin wal fakkaachuu danda’u. Qonnaan bultoota gorsan naannoo mariisisuun dura yaala hin filatinaa.' },
    'Possible bacterial disease symptoms': { label: 'Mallattoolee dhukkuba baakteeriyaa ta’uu danda’an', guidance: 'Mallattooleen mul’atan miidhaa baakteeriyaatiin wal fakkaachuu danda’u. Mirkaneessuuf ogeessa qonnaa naannoo mariisisaa.' },
    'Possible viral disease symptoms': { label: 'Mallattoolee dhukkuba vaayirasii ta’uu danda’an', guidance: 'Baalli mallattoolee vaayirasiin wal fakkaatan qabaachuu danda’a. Midhaan biroo ilaalaa, ogeessa qonnaa naannoo mariisisaa.' },
    'Possible nutrient deficiency': { label: 'Hanqina soorataa ta’uu danda’u', guidance: 'Baalli kun mallattoo hanqina soorataa qabaachuu danda’a. Xaa’oo dabaluu dura haala biyyee qoradhaa, gorsa naannoos gaafadhaa.' },
    'Possible pest damage': { label: 'Miidhaa ilbiisotaa ta’uu danda’u', guidance: 'Suuraan mallattoo ilbiisotaa agarsiisuu danda’a. Gama lamaanuu baalaa fi midhaan naannoo ilaalaa, gorsa bulchiinsa ilbiisotaa barbaadaa.' },
    'Unclear image — retake the photo': { label: 'Suuraa ifa hin taane — irra deebi’ii kaasi', guidance: 'Suuraan odeeffannoo gahaa hin kennine. Baala guutuu fi bakka miidhame ifa gaarii keessatti kaasi.' },
  },
};

const safeNote: Record<string, string> = {
  en: 'AI screening can be wrong and cannot confirm a disease. Do not apply pesticides or other treatments based only on this result; consult a qualified local agricultural expert.',
  am: 'የAI ምርመራ ሊሳሳት ይችላል፤ በሽታን ማረጋገጥ አይችልም። በዚህ ውጤት ብቻ ተመርኩዘው ፀረ-ተባይ ወይም ሌላ ሕክምና አይጠቀሙ፤ የአካባቢ የግብርና ባለሙያ ያማክሩ።',
  om: 'Xiinxalli AI dogoggoruu danda’a, dhukkuba mirkaneessuus hin danda’u. Bu’aa kana qofaan qoricha ilbiisotaa ykn yaala biraa hin fayyadaminaa; ogeessa qonnaa naannoo mariisisaa.',
};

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

export const handler = router({
  'GET /api/_healthcheck': [async () => json({ message: 'Success' })],
  'POST /api/analyse': [
    async ({ body }) => {
      const payload = (body || {}) as {
        image?: string;
        mimeType?: string;
        language?: string;
      };
      if (!payload.image || !payload.mimeType || !payload.mimeType.startsWith('image/')) {
        return error('A valid crop-leaf image is required.', 400);
      }
      const language = payload.language === 'am' || payload.language === 'om' ? payload.language : 'en';
      try {
        const result = await ai.classify({
          prompt:
            'Assess this crop leaf photo for visible plant-health symptoms. Choose the closest broad category only. Do not claim a specific species or exact disease unless clearly supported. If the photo is not a crop leaf, is blurry, or symptoms cannot be assessed, choose Unclear image — retake the photo. This is an educational screening result, not a professional diagnosis.',
          labels,
          images: [{ data: payload.image, mimeType: payload.mimeType }],
          maxRetries: 1,
          thinkingMode: 'FAST',
        });
        const localizedResult = localized[language]?.[result.label];
        return json({
          label: localizedResult?.label || result.label,
          guidance: localizedResult?.guidance || guidanceByLabel[result.label] || 'The result is uncertain. Compare with other plants and seek local agricultural advice.',
          note: safeNote[language],
        });
      } catch (err) {
        console.error('Crop leaf analysis failed', err);
        return error(
          language === 'am'
            ? 'የትንተና አገልግሎቱ ለጊዜው አይገኝም። ቆይተው እንደገና ይሞክሩ።'
            : language === 'om'
              ? 'Tajaajilli xiinxalaa yeroo ammaa hin argamu. Maaloo booda irra deebi’ii yaali.'
              : 'Analysis service is temporarily unavailable. Please try again later.',
          502
        );
      }
    },
  ],
  'POST /api/care-guide': [
    async ({ body }) => {
      const payload = (body || {}) as {
        label?: string;
        guidance?: string;
        question?: string;
        language?: string;
      };
      const label = typeof payload.label === 'string' ? payload.label.trim().slice(0, 160) : '';
      const guidance = typeof payload.guidance === 'string' ? payload.guidance.trim().slice(0, 800) : '';
      const question = typeof payload.question === 'string' ? payload.question.trim() : '';
      if (!label || !guidance) {
        return error('A screening result is required for crop-care guidance.', 400);
      }
      if (question.length > 500) {
        return error('Follow-up questions must be 500 characters or fewer.', 400);
      }
      const language =
        payload.language === 'am' || payload.language === 'om' ? payload.language : 'en';
      const languageName =
        language === 'am' ? 'Amharic' : language === 'om' ? 'Afaan Oromo' : 'English';
      try {
        const response = await ai.generate({
          system:
            `You are LeafCare AI, an educational crop-care helper. The input is an uncertain image-based screening, never a confirmed diagnosis. Reply in ${languageName}, in plain, practical language. Do not claim to identify a specific disease or crop unless the user supplied reliable information. Do not recommend, name, or prescribe pesticides, crop medicines, brands, active ingredients, mixtures, application amounts, or schedules. Do not recommend human or animal medicines. For chemical treatment questions, explain that the crop and cause must first be confirmed by a qualified local agricultural expert, who can recommend a locally registered product and label directions. Prefer safe observation and general non-chemical care steps. Never tell the user to apply treatment based only on an AI photo screening.`,
          prompt: question
            ? `Possible screening result: ${label}. Existing guidance: ${guidance}. The farmer's follow-up question is: ${question}. Answer the question directly, explain uncertainty, and give safe next steps.`
            : `Possible screening result: ${label}. Existing guidance: ${guidance}. Give three short, practical non-chemical crop-care or observation steps that fit this broad result. Then add a brief treatment caution directing the farmer to confirm the crop and cause with a local agricultural expert before using any crop medicine or pesticide.`,
          temperature: 0.2,
          maxTokens: 500,
          thinkingMode: 'FAST',
        });
        return json({ text: response.text });
      } catch (err) {
        console.error('Crop-care guidance generation failed', err);
        return error(
          language === 'am'
            ? 'የእንክብካቤ ምክር ለጊዜው አልተዘጋጀም። እባክዎ እንደገና ይሞክሩ።'
            : language === 'om'
              ? 'Gorsi kunuunsaa yeroo ammaa hin qophoofne. Maaloo irra deebi’ii yaali.'
              : 'Care guidance is temporarily unavailable. Please try again.',
          502
        );
      }
    },
  ],
});
