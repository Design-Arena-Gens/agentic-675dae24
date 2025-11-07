'use client'

import { useState } from 'react'
import VideoGenerator from './components/VideoGenerator'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 animate-gradient">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
            🎯 Study Motivation Video Generator
          </h1>
          <p className="text-xl text-blue-200">
            Generate inspiring AI-powered motivation videos in seconds
          </p>
        </div>
        <VideoGenerator />
      </div>
    </main>
  )
}
