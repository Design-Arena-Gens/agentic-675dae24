'use client'

import { useState } from 'react'

interface VideoData {
  videoUrl: string
  story: string
  quote: string
  language: string
}

export default function VideoGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState('')
  const [videoData, setVideoData] = useState<VideoData | null>(null)
  const [error, setError] = useState('')

  const generateVideo = async () => {
    setIsGenerating(true)
    setError('')
    setVideoData(null)
    setProgress('🤖 Generating motivational story...')

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate video')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response stream')
      }

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)

            if (data === '[DONE]') {
              continue
            }

            try {
              const parsed = JSON.parse(data)

              if (parsed.progress) {
                setProgress(parsed.progress)
              }

              if (parsed.videoUrl) {
                setVideoData({
                  videoUrl: parsed.videoUrl,
                  story: parsed.story,
                  quote: parsed.quote,
                  language: parsed.language,
                })
                setProgress('✅ Video generated successfully!')
              }
            } catch (e) {
              console.error('Failed to parse SSE data:', e)
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Error generating video:', err)
      setError(err.message || 'Failed to generate video. Please try again.')
      setProgress('')
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadVideo = () => {
    if (videoData?.videoUrl) {
      const a = document.createElement('a')
      a.href = videoData.videoUrl
      a.download = `motivation-video-${Date.now()}.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
        {!videoData && (
          <div className="text-center">
            <button
              onClick={generateVideo}
              disabled={isGenerating}
              className={`px-12 py-6 text-2xl font-bold rounded-xl transition-all transform hover:scale-105 ${
                isGenerating
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-lg'
              } text-white`}
            >
              {isGenerating ? '⚡ Generating...' : '🚀 Generate Motivation Video'}
            </button>

            {progress && (
              <div className="mt-8">
                <div className="bg-blue-500/20 rounded-lg p-6 border border-blue-400/30">
                  <p className="text-white text-lg font-semibold">{progress}</p>
                  <div className="mt-4 w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full animate-pulse"
                         style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-8 bg-red-500/20 border border-red-500/50 rounded-lg p-6">
                <p className="text-red-200 text-lg">❌ {error}</p>
              </div>
            )}
          </div>
        )}

        {videoData && (
          <div className="space-y-6">
            <div className="bg-black rounded-xl overflow-hidden shadow-2xl">
              <video
                controls
                className="w-full"
                src={videoData.videoUrl}
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="bg-white/5 rounded-lg p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-3">📖 Story:</h3>
              <p className="text-gray-200 leading-relaxed">{videoData.story}</p>
            </div>

            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-6 border border-yellow-500/30">
              <h3 className="text-xl font-bold text-white mb-3">💡 Quote:</h3>
              <p className="text-yellow-100 text-lg font-semibold italic">&ldquo;{videoData.quote}&rdquo;</p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={downloadVideo}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg"
              >
                ⬇️ Download Video
              </button>
              <button
                onClick={() => {
                  setVideoData(null)
                  setProgress('')
                }}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg"
              >
                ✨ Generate Another
              </button>
            </div>

            <div className="text-center text-gray-300 text-sm">
              Language: <span className="font-semibold text-white">{videoData.language}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 text-center text-white/80 text-sm">
        <p>Each video is unique with AI-generated stories and motivational content</p>
      </div>
    </div>
  )
}
