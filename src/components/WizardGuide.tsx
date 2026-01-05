'use client';

import { useState, useEffect } from 'react';

interface WizardGuideProps {
  message: string;
  mood?: 'neutral' | 'excited' | 'thinking' | 'celebrating' | 'concerned';
  typing?: boolean;
}

const WIZARD_MOODS = {
  neutral: '🧙‍♂️',
  excited: '🧙‍♂️✨',
  thinking: '🧙‍♂️🤔',
  celebrating: '🧙‍♂️🎉',
  concerned: '🧙‍♂️📜',
};

export function WizardGuide({ message, mood = 'neutral', typing = false }: WizardGuideProps) {
  const [displayedMessage, setDisplayedMessage] = useState('');
  const [isTyping, setIsTyping] = useState(typing);

  useEffect(() => {
    if (typing) {
      setIsTyping(true);
      setDisplayedMessage('');
      let index = 0;
      const interval = setInterval(() => {
        if (index < message.length) {
          setDisplayedMessage(prev => prev + message[index]);
          index++;
        } else {
          setIsTyping(false);
          clearInterval(interval);
        }
      }, 30);
      return () => clearInterval(interval);
    } else {
      setDisplayedMessage(message);
    }
  }, [message, typing]);

  return (
    <div className="flex items-start gap-4 animate-fade-in">
      {/* Wizard Avatar */}
      <div className="flex-shrink-0">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-mystic-600 to-mystic-800 flex items-center justify-center text-3xl shadow-lg glow-mystic animate-float">
          <span role="img" aria-label="wizard">
            {mood === 'neutral' && '🧙‍♂️'}
            {mood === 'excited' && '🧙‍♂️'}
            {mood === 'thinking' && '🤔'}
            {mood === 'celebrating' && '🎉'}
            {mood === 'concerned' && '📜'}
          </span>
        </div>
        <p className="text-center text-xs text-parchment-400 mt-1 font-display">Archimedes</p>
      </div>

      {/* Speech Bubble */}
      <div className="wizard-bubble flex-1 max-w-2xl">
        <p className="text-parchment-200 text-lg leading-relaxed font-body">
          {displayedMessage}
          {isTyping && (
            <span className="inline-block w-2 h-5 bg-mystic-400 ml-1 animate-pulse" />
          )}
        </p>
        {mood === 'excited' && (
          <div className="absolute -top-2 -right-2">
            <span className="text-2xl animate-sparkle">✨</span>
          </div>
        )}
      </div>
    </div>
  );
}

// Wizard messages for each step
export const WIZARD_MESSAGES = {
  welcome: "Greetings, dear author! I am Archimedes, keeper of the Moore Universe Bible. I shall help you catalog your magnificent works. Shall we begin?",
  
  upload: "Ah, you have a new manuscript to add to the archives! Simply drop your document here — I can read scrolls in the form of .docx, .pdf, or even images of handwritten notes (.jpg, .png).",
  
  processing: "Fascinating... Let me study this carefully. I'm examining every word, every character, every realm you've created...",
  
  processing_complete: "Splendid! I've finished my analysis. I found quite a treasure trove of information! Let's review my findings together, shall we?",
  
  review_work_intro: "First, let's confirm the basic details about this work. I've made my best guesses, but you know your creation better than anyone!",
  
  review_characters_intro: (count: number) => 
    count === 0 
      ? "Hmm, I didn't detect any characters in this piece. That's perfectly fine for some works! Shall we continue?"
      : count === 1
        ? "I discovered one soul wandering through your pages. Let's make sure I've captured them correctly!"
        : `Wonderful! I've discovered ${count} characters in your work. Let's review each one to ensure I've captured their essence properly.`,
  
  review_character: (name: string) => 
    `Ah, ${name}! Tell me, have I captured this character's spirit correctly?`,
  
  review_locations_intro: (count: number) =>
    count === 0
      ? "I didn't find any specific locations in this piece. Some works transcend physical space! Shall we move on?"
      : count === 1
        ? "I found one location in your work. Let's make sure I've mapped it correctly!"
        : `I've mapped ${count} locations from your work. Places have such power in stories — let's review each one.`,
  
  review_location: (name: string) =>
    `${name} — what a place! Have I captured its essence?`,
  
  review_events_intro: (count: number) =>
    count === 0
      ? "I didn't identify any major timeline events. Not every work needs a chronicled history!"
      : count === 1
        ? "I found one significant event in your narrative. Let's verify the details!"
        : `I've chronicled ${count} events from your story. Time is a river — let's make sure I've charted it correctly.`,
  
  review_event: (title: string) =>
    `"${title}" — a pivotal moment! Is this how it transpired?`,
  
  review_connections: "Now for the exciting part! Let me show you how this work connects to your existing universe...",
  
  complete: "Magnificent! Your work has been safely added to the archives. The Moore Universe Bible grows ever richer! What would you like to do next?",
  
  error: "Oh dear, something went awry in my arcane processes. Let me try that again...",
  
  no_content: "Hmm, I'm having trouble reading this document. Could you try a different format, or check that the file isn't empty?",
};
