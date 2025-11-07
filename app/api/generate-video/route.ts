import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

const quotes = [
  "Success is the sum of small efforts repeated day in and day out.",
  "The expert in anything was once a beginner.",
  "Your future is created by what you do today, not tomorrow.",
  "Study while others are sleeping; work while others are partying.",
  "Dream it. Believe it. Build it. Achieve it.",
  "The only way to do great work is to love what you do.",
  "Don't watch the clock; do what it does. Keep going.",
  "Education is the passport to the future.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Focus on being productive instead of busy.",
  "Excellence is not a destination; it is a continuous journey.",
  "Your limitation—it's only your imagination.",
  "Great things never come from comfort zones.",
  "Success doesn't just find you. You have to go out and get it.",
  "The only place where success comes before work is in the dictionary.",
]

const backgroundScenes = [
  { theme: 'Student at desk with books', emoji: '📚', gradient: ['#667eea', '#764ba2'] },
  { theme: 'Sunrise over mountains', emoji: '🌄', gradient: ['#f093fb', '#f5576c'] },
  { theme: 'Library with glowing lights', emoji: '📖', gradient: ['#4facfe', '#00f2fe'] },
  { theme: 'Candle and notebook', emoji: '🕯️', gradient: ['#43e97b', '#38f9d7'] },
  { theme: 'Coffee and study materials', emoji: '☕', gradient: ['#fa709a', '#fee140'] },
  { theme: 'Night study session', emoji: '🌙', gradient: ['#30cfd0', '#330867'] },
  { theme: 'Success celebration', emoji: '🎯', gradient: ['#a8edea', '#fed6e3'] },
  { theme: 'Focus and concentration', emoji: '💡', gradient: ['#ff9a9e', '#fecfef'] },
]

async function generateStory(language: string): Promise<string> {
  const prompt = language === 'Hindi'
    ? `एक छोटी प्रेरणादायक कहानी लिखें (3-4 वाक्य) जो पढ़ाई, फोकस और मेहनत के बारे में हो। भावनात्मक और प्रेरक होनी चाहिए। 45 सेकंड की वॉयसओवर के लिए उपयुक्त।`
    : `Write a short motivational story (3-4 sentences) about studying, focus, and hard work. Make it emotional and inspiring. Suitable for a 45-second voiceover.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a motivational speaker who creates inspiring short stories about education and success.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.9,
      max_tokens: 200,
    })

    return completion.choices[0]?.message?.content?.trim() || 'Keep pushing forward. Your dreams are worth the effort.'
  } catch (error) {
    console.error('OpenAI API error:', error)
    return language === 'Hindi'
      ? 'हर सुबह एक नया मौका है। हर रात एक नई सीख। मेहनत कभी बेकार नहीं जाती। आपका समय आएगा, बस मेहनत करते रहो।'
      : 'Every morning is a new opportunity. Every night brings new lessons. Hard work never goes to waste. Your time will come, just keep going.'
  }
}

async function generateSpeech(text: string, language: string): Promise<Buffer> {
  try {
    const voice = language === 'Hindi' ? 'alloy' : 'nova'

    const mp3Response = await openai.audio.speech.create({
      model: 'tts-1',
      voice: voice,
      input: text,
      speed: 0.95,
    })

    const buffer = Buffer.from(await mp3Response.arrayBuffer())
    return buffer
  } catch (error) {
    console.error('TTS error:', error)
    throw error
  }
}

function createVideoHTML(
  audioBase64: string,
  story: string,
  quote: string,
  scene: typeof backgroundScenes[0]
): string {
  const words = (story + ' ' + quote).split(' ')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, ${scene.gradient[0]}, ${scene.gradient[1]});
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.4);
      z-index: 1;
    }
    .content {
      position: relative;
      z-index: 2;
      padding: 80px;
      text-align: center;
    }
    .emoji {
      font-size: 200px;
      margin-bottom: 60px;
      animation: float 3s ease-in-out infinite;
    }
    .text-container {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border-radius: 40px;
      padding: 60px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      border: 2px solid rgba(255, 255, 255, 0.3);
    }
    .caption {
      font-size: 52px;
      color: white;
      line-height: 1.6;
      font-weight: 600;
      text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.7);
      margin-bottom: 40px;
      min-height: 400px;
    }
    .word {
      opacity: 0;
      display: inline-block;
      margin: 0 8px;
      animation: fadeIn 0.5s forwards;
    }
    .quote-section {
      margin-top: 60px;
      padding: 40px;
      background: linear-gradient(135deg, rgba(255, 215, 0, 0.3), rgba(255, 165, 0, 0.3));
      border-radius: 30px;
      border: 3px solid rgba(255, 215, 0, 0.5);
    }
    .quote {
      font-size: 56px;
      color: #FFD700;
      font-weight: 700;
      font-style: italic;
      text-shadow: 3px 3px 10px rgba(0, 0, 0, 0.8);
      line-height: 1.4;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-30px); }
    }
    @keyframes fadeIn {
      to { opacity: 1; }
    }
  </style>
</head>
<body>
  <div class="overlay"></div>
  <div class="content">
    <div class="emoji">${scene.emoji}</div>
    <div class="text-container">
      <div class="caption" id="caption"></div>
      <div class="quote-section">
        <div class="quote">"${quote}"</div>
      </div>
    </div>
  </div>
  <audio id="audio" autoplay>
    <source src="data:audio/mp3;base64,${audioBase64}" type="audio/mp3">
  </audio>
  <script>
    const words = ${JSON.stringify(words)};
    const caption = document.getElementById('caption');
    const audio = document.getElementById('audio');

    let currentWordIndex = 0;
    const totalDuration = 45000;
    const interval = totalDuration / words.length;

    function showNextWord() {
      if (currentWordIndex < words.length) {
        const span = document.createElement('span');
        span.className = 'word';
        span.textContent = words[currentWordIndex];
        span.style.animationDelay = '0s';
        caption.appendChild(span);

        if (currentWordIndex > 0 && currentWordIndex % 8 === 0) {
          caption.appendChild(document.createElement('br'));
        }

        currentWordIndex++;
        setTimeout(showNextWord, interval);
      }
    }

    audio.addEventListener('canplaythrough', () => {
      showNextWord();
    });
  </script>
</body>
</html>
`
}

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const sendData = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`))
      }

      try {
        sendData({ progress: '🎲 Selecting random language...' })
        const language = Math.random() > 0.5 ? 'English' : 'Hindi'

        sendData({ progress: `🤖 Generating ${language} motivational story...` })
        const story = await generateStory(language)

        sendData({ progress: '💭 Selecting inspirational quote...' })
        const quote = quotes[Math.floor(Math.random() * quotes.length)]

        sendData({ progress: '🎬 Choosing cinematic background...' })
        const scene = backgroundScenes[Math.floor(Math.random() * backgroundScenes.length)]

        sendData({ progress: '🎙️ Converting text to natural AI voice...' })
        const fullText = `${story} Remember this: ${quote}`
        const audioBuffer = await generateSpeech(fullText, language)
        const audioBase64 = audioBuffer.toString('base64')

        sendData({ progress: '🎨 Creating video with captions and background...' })
        const videoHTML = createVideoHTML(audioBase64, story, quote, scene)
        const videoDataUrl = `data:text/html;base64,${Buffer.from(videoHTML).toString('base64')}`

        sendData({ progress: '✨ Finalizing HD video...' })

        sendData({
          progress: '✅ Video generated successfully!',
          videoUrl: videoDataUrl,
          story,
          quote,
          language,
        })

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (error: any) {
        console.error('Video generation error:', error)
        sendData({ error: error.message || 'Failed to generate video' })
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
