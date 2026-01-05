'use client';

import { useState } from 'react';
import { WizardGuide, WIZARD_MESSAGES } from '@/components/WizardGuide';
import { FileUpload } from '@/components/FileUpload';
import { ProgressSteps } from '@/components/ProgressSteps';
import { WorkReviewForm } from '@/components/WorkReviewForm';
import { CharacterReviewForm } from '@/components/CharacterReviewForm';
import { LocationReviewForm } from '@/components/LocationReviewForm';
import { EventReviewForm } from '@/components/EventReviewForm';
import { 
  WizardStep, 
  ExtractionResult, 
  ExtractedWork, 
  ExtractedCharacter, 
  ExtractedLocation, 
  ExtractedEvent 
} from '@/types/database';
import { BookOpen, Sparkles, Home, Upload, Library } from 'lucide-react';
import Link from 'next/link';

export default function UploadWizardPage() {
  const [currentStep, setCurrentStep] = useState<WizardStep>('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  // Extraction results
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [reviewedWork, setReviewedWork] = useState<ExtractedWork | null>(null);
  const [reviewedCharacters, setReviewedCharacters] = useState<ExtractedCharacter[]>([]);
  const [reviewedLocations, setReviewedLocations] = useState<ExtractedLocation[]>([]);
  const [reviewedEvents, setReviewedEvents] = useState<ExtractedEvent[]>([]);
  
  // Final result
  const [savedWorkId, setSavedWorkId] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setUploadedFile(file);
    setError(null);
    setIsProcessing(true);
    setCurrentStep('processing');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to process document');
      }

      const result: ExtractionResult = await response.json();
      setExtraction(result);
      setReviewedWork(result.work);
      setReviewedCharacters(result.characters);
      setReviewedLocations(result.locations);
      setReviewedEvents(result.events);
      setCurrentStep('review_work');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setCurrentStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWorkSave = (work: ExtractedWork) => {
    setReviewedWork(work);
    setCurrentStep('review_characters');
  };

  const handleCharactersSave = (characters: ExtractedCharacter[]) => {
    setReviewedCharacters(characters);
    setCurrentStep('review_locations');
  };

  const handleLocationsSave = (locations: ExtractedLocation[]) => {
    setReviewedLocations(locations);
    setCurrentStep('review_events');
  };

  const handleEventsSave = async (events: ExtractedEvent[]) => {
    setReviewedEvents(events);
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          work: reviewedWork,
          characters: reviewedCharacters,
          locations: reviewedLocations,
          events: events,
          originalFileName: uploadedFile?.name,
          originalFileType: uploadedFile?.type,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save');
      }

      const result = await response.json();
      setSavedWorkId(result.workId);
      setCurrentStep('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetWizard = () => {
    setCurrentStep('upload');
    setUploadedFile(null);
    setExtraction(null);
    setReviewedWork(null);
    setReviewedCharacters([]);
    setReviewedLocations([]);
    setReviewedEvents([]);
    setSavedWorkId(null);
    setError(null);
  };

  const getWizardMessage = () => {
    switch (currentStep) {
      case 'upload':
        return WIZARD_MESSAGES.upload;
      case 'processing':
        return WIZARD_MESSAGES.processing;
      case 'review_work':
        return WIZARD_MESSAGES.review_work_intro;
      case 'review_characters':
        return WIZARD_MESSAGES.review_characters_intro(reviewedCharacters.length);
      case 'review_locations':
        return WIZARD_MESSAGES.review_locations_intro(reviewedLocations.length);
      case 'review_events':
        return WIZARD_MESSAGES.review_events_intro(reviewedEvents.length);
      case 'complete':
        return WIZARD_MESSAGES.complete;
      default:
        return WIZARD_MESSAGES.welcome;
    }
  };

  const getWizardMood = () => {
    switch (currentStep) {
      case 'processing':
        return 'thinking' as const;
      case 'complete':
        return 'celebrating' as const;
      case 'review_work':
      case 'review_characters':
      case 'review_locations':
      case 'review_events':
        return 'excited' as const;
      default:
        return 'neutral' as const;
    }
  };

  return (
    <div className="min-h-screen bg-ink-900">
      {/* Header */}
      <header className="border-b border-tome-800 bg-ink-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-mystic-600 to-mystic-800 flex items-center justify-center glow-mystic group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-xl text-parchment-100">Moore Universe Bible</h1>
              <p className="text-xs text-parchment-500">Archive of Creative Works</p>
            </div>
          </Link>
          
          <nav className="flex items-center gap-2">
            <Link href="/" className="btn-ghost flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link href="/library" className="btn-ghost flex items-center gap-2">
              <Library className="w-4 h-4" />
              <span className="hidden sm:inline">Library</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <ProgressSteps
            currentStep={currentStep}
            characterCount={reviewedCharacters.length}
            locationCount={reviewedLocations.length}
            eventCount={reviewedEvents.length}
          />
        </div>

        {/* Wizard Guide */}
        <div className="mb-8">
          <WizardGuide
            message={getWizardMessage()}
            mood={getWizardMood()}
            typing={currentStep === 'processing'}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300 animate-fade-in">
            <p className="font-medium">Oops! Something went wrong:</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        )}

        {/* Extraction Confidence */}
        {extraction && currentStep !== 'upload' && currentStep !== 'processing' && currentStep !== 'complete' && (
          <div className="mb-6 p-4 bg-mystic-900/20 border border-mystic-800 rounded-lg animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-parchment-300 text-sm">Extraction Confidence</span>
              <span className="text-mystic-400 font-medium">{extraction.extraction_confidence}%</span>
            </div>
            <div className="mt-2 h-2 bg-ink-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-mystic-600 to-mystic-400 transition-all duration-500"
                style={{ width: `${extraction.extraction_confidence}%` }}
              />
            </div>
            {extraction.notes.length > 0 && (
              <div className="mt-3 text-sm text-parchment-400">
                <p className="font-medium text-parchment-300 mb-1">Notes from analysis:</p>
                <ul className="list-disc list-inside space-y-1">
                  {extraction.notes.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="card-elevated p-6 lg:p-8">
          {/* Upload Step */}
          {currentStep === 'upload' && (
            <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          )}

          {/* Processing Step */}
          {currentStep === 'processing' && (
            <div className="text-center py-12 animate-fade-in">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-mystic-900/50 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-mystic-400 animate-pulse" />
              </div>
              <p className="text-xl text-parchment-200 font-display mb-2">Analyzing your manuscript...</p>
              <p className="text-parchment-400">This may take a moment for longer documents.</p>
              
              <div className="mt-8 max-w-md mx-auto">
                <div className="h-1 bg-ink-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-mystic-600 to-mystic-400 animate-pulse" style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          )}

          {/* Work Review Step */}
          {currentStep === 'review_work' && reviewedWork && (
            <WorkReviewForm
              work={reviewedWork}
              onSave={handleWorkSave}
            />
          )}

          {/* Characters Review Step */}
          {currentStep === 'review_characters' && (
            <CharacterReviewForm
              characters={reviewedCharacters}
              onSave={handleCharactersSave}
              onBack={() => setCurrentStep('review_work')}
            />
          )}

          {/* Locations Review Step */}
          {currentStep === 'review_locations' && (
            <LocationReviewForm
              locations={reviewedLocations}
              onSave={handleLocationsSave}
              onBack={() => setCurrentStep('review_characters')}
            />
          )}

          {/* Events Review Step */}
          {currentStep === 'review_events' && (
            <EventReviewForm
              events={reviewedEvents}
              onSave={handleEventsSave}
              onBack={() => setCurrentStep('review_locations')}
            />
          )}

          {/* Complete Step */}
          {currentStep === 'complete' && (
            <div className="text-center py-12 animate-fade-in">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center glow-mystic">
                <span className="text-5xl">🎉</span>
              </div>
              <h2 className="text-3xl font-display text-parchment-100 mb-4">
                Successfully Archived!
              </h2>
              <p className="text-parchment-300 mb-8 max-w-md mx-auto">
                "{reviewedWork?.title}" has been added to the Moore Universe Bible.
                {reviewedCharacters.length > 0 && ` ${reviewedCharacters.length} character(s),`}
                {reviewedLocations.length > 0 && ` ${reviewedLocations.length} location(s),`}
                {reviewedEvents.length > 0 && ` and ${reviewedEvents.length} event(s)`}
                {' '}have been catalogued.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button onClick={resetWizard} className="btn-primary">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Another
                </button>
                <Link href={`/work/${savedWorkId}`} className="btn-secondary">
                  View in Library →
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-tome-800 mt-16 py-8 text-center text-parchment-500 text-sm">
        <p>Moore Universe Bible • Powered by Gemini AI</p>
      </footer>
    </div>
  );
}
