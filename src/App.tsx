import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Brain,
  Headphones,
  MessageSquare,
  Sparkles,
  Users,
  Settings,
} from "lucide-react";

interface ConversationStep {
  id: string;
  aiText: string;
  userResponse?: string;
  isComplete: boolean;
}

interface TTSSettings {
  rate: number;
  pitch: number;
  volume: number;
  voice: string;
}

const subjects = [
  "Mathematics",
  "English",
  "Biology",
  "Chemistry",
  "Physics",
  "Geography",
  "History",
  "Government",
  "Economics",
  "Agriculture",
  "Commerce",
  "Literature",
  "ICT",
  "Fine Art",
  "Physical Education",
];

const hobbies = [
  "Playing games",
  "Drawing",
  "Reading",
  "Building things",
  "Helping people",
  "Outdoor activities",
  "Sports",
  "Coding",
  "Writing",
  "Music",
];

function App() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [conversation, setConversation] = useState<ConversationStep[]>([]);
  const [ttsSettings, setTtsSettings] = useState<TTSSettings>({
    rate: 0.8,
    pitch: 1.0,
    volume: 0.8,
    voice: "",
  });
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [showSettings, setShowSettings] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [audioWaveform, setAudioWaveform] = useState<number[]>([]);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  // Initialize conversation steps
  const conversationSteps: ConversationStep[] = [
    {
      id: "welcome",
      aiText:
        "Hello! Welcome to Trinity College School Artificial Intelligence Career Advisor. I am here to help you think about your future job. Let us play a game. Tell me about what you love!",
      isComplete: false,
    },
    {
      id: "subject",
      aiText:
        "What is your favorite subject in school? For example: Mathematics, English, Biology, Physics, History, Geography, Government, Economics, Chemistry, Agriculture, Commerce, Literature, I-C-T, Fine Art, or Physical Education.",
      isComplete: false,
    },
    {
      id: "hobby",
      aiText:
        "What do you enjoy most in your free time? For example: Playing games, Drawing, Reading, Building things, or Helping people.",
      isComplete: false,
    },
    {
      id: "conclusion",
      aiText:
        "Remember: learning Coding, Artificial Intelligence, and exploring your talents will open many doors. Good luck on your career journey!",
      isComplete: false,
    },
  ];

  // Initialize speech recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");

        setTranscript(transcript);

        if (event.results[0].isFinal) {
          handleUserResponse(transcript);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    // Load available voices
    const loadVoices = () => {
      const voices = synthRef.current.getVoices();
      setAvailableVoices(voices);

      // Select first female voice or fallback to first voice
      const femaleVoice = voices.find(
        (voice) =>
          voice.lang === "en-US" &&
          (voice.name.toLowerCase().includes("female") ||
            voice.name.toLowerCase().includes("woman") ||
            voice.name.toLowerCase().includes("zira") ||
            voice.name.toLowerCase().includes("zira") ||
            voice.name.toLowerCase().includes("samantha") ||
            voice.name.toLowerCase().includes("susan") ||
            voice.name.toLowerCase().includes("hazel"))
      );

      setTtsSettings((prev) => ({
        ...prev,
        voice:
          femaleVoice?.name ||
          voices.find((v) => v.lang === "en-US")?.name ||
          voices[0]?.name ||
          "",
      }));
    };

    loadVoices();
    synthRef.current.onvoiceschanged = loadVoices;

    // Initialize conversation
    setConversation(conversationSteps);

    // Generate audio waveform animation
    const interval = setInterval(() => {
      if (isSpeaking) {
        setAudioWaveform(Array.from({ length: 20 }, () => Math.random() * 100));
      } else {
        setAudioWaveform(Array.from({ length: 20 }, () => 10));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isSpeaking]);

  const speak = (text: string) => {
    // Cancel any existing speech first
    synthRef.current.cancel();

    // Wait a moment before starting new speech
    setTimeout(() => {
      // Add pauses for better pronunciation
      const processedText = text
        .replace(/\./g, ". ")
        .replace(/,/g, ", ")
        .replace(/:/g, ": ")
        .replace(/;/g, "; ")
        .replace(/!/g, "! ")
        .replace(/\?/g, "? ")
        .replace(/\s+/g, " ")
        .trim();

      const utterance = new SpeechSynthesisUtterance(processedText);
      const selectedVoice = availableVoices.find(
        (voice) => voice.name === ttsSettings.voice
      );

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      // Slower speech for clarity
      utterance.rate = Math.max(ttsSettings.rate, 0.5);
      utterance.pitch = ttsSettings.pitch;
      utterance.volume = ttsSettings.volume;

      // Ensure complete pronunciation
      utterance.lang = "en-US";

      utterance.onstart = () => {
        console.log("Speech started:", processedText);
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        console.log("Speech ended:", processedText);
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error("Speech error:", event);
        setIsSpeaking(false);
      };

      utterance.onpause = () => {
        console.log("Speech paused");
      };

      utterance.onresume = () => {
        console.log("Speech resumed");
      };

      synthRef.current.speak(utterance);
    }, 200);
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript("");
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const stopSpeaking = () => {
    synthRef.current.cancel();
    setIsSpeaking(false);
  };

  const handleUserResponse = (response: string) => {
    console.log("User response received:", response);

    const updatedConversation = [...conversation];
    updatedConversation[currentStep].userResponse = response;
    updatedConversation[currentStep].isComplete = true;

    setConversation(updatedConversation);

    // Process response and provide career advice, then move to next step
    setTimeout(() => {
      let adviceText = "";

      if (currentStep === 1) {
        // Subject-based career advice
        adviceText = getSubjectCareerAdvice(response);
        console.log("Subject advice generated:", adviceText);
      } else if (currentStep === 2) {
        // Hobby-based career advice
        adviceText = getHobbyCareerAdvice(response);
        console.log("Hobby advice generated:", adviceText);
      }

      // If we have advice, speak it and add to conversation
      if (adviceText) {
        // Wait for any current speech to finish, then speak advice
        const speakAdvice = () => {
          if (synthRef.current.speaking) {
            setTimeout(speakAdvice, 100);
            return;
          }
          console.log("Speaking advice:", adviceText);
          speak(adviceText);
        };

        speakAdvice();

        // Add advice to conversation
        setTimeout(() => {
          setConversation((prev) => {
            const newConv = [...prev];
            const adviceStep: ConversationStep = {
              id: `advice-${currentStep}-${Date.now()}`,
              aiText: adviceText,
              isComplete: true,
            };
            newConv.splice(currentStep + 1, 0, adviceStep);
            return newConv;
          });
          setCurrentStep((prev) => prev + 1);
        }, 1000);
      }

      // Move to next main step after advice
      const nextStepIndex = currentStep + (adviceText ? 2 : 1);
      if (nextStepIndex < conversationSteps.length) {
        setTimeout(
          () => {
            console.log("Moving to next step:", nextStepIndex);
            setCurrentStep(nextStepIndex);

            // Wait for advice speech to finish before asking next question
            const speakNext = () => {
              if (synthRef.current.speaking) {
                setTimeout(speakNext, 500);
                return;
              }
              console.log(
                "Speaking next question:",
                conversationSteps[nextStepIndex].aiText
              );
              speak(conversationSteps[nextStepIndex].aiText);
            };

            setTimeout(speakNext, adviceText ? 8000 : 1000);
          },
          adviceText ? 2000 : 1000
        );
      }
    }, 500);
  };

  const getSubjectCareerAdvice = (response: string): string => {
    const subjectCareers: { [key: string]: string } = {
      mathematics:
        "Engineer, Data Analyst, Actuary, Statistician, or Economist",
      english: "Writer, Journalist, Lawyer, Teacher, or Editor",
      biology: "Doctor, Nurse, Biologist, Pharmacist, or Veterinarian",
      chemistry: "Pharmacist, Chemical Engineer, Lab Technician, or Researcher",
      physics: "Engineer, Pilot, Astronomer, or Physicist",
      geography: "Urban Planner, Geologist, Environmentalist, or Cartographer",
      history: "Historian, Archivist, Lawyer, or Diplomat",
      government: "Politician, Civil Servant, Lawyer, or Public Administrator",
      economics: "Economist, Accountant, Banker, or Financial Analyst",
      agriculture:
        "Farmer, Agronomist, Food Scientist, or Agricultural Engineer",
      commerce: "Entrepreneur, Business Manager, Accountant, or Banker",
      literature: "Author, Playwright, Teacher, Actor, or Editor",
      ict: "Software Developer, Network Engineer, I-T Support, or A-I Specialist",
      "fine art": "Artist, Graphic Designer, Animator, or Architect",
      "physical education": "Athlete, Coach, Physiotherapist, or Trainer",
    };

    for (const [subject, careers] of Object.entries(subjectCareers)) {
      if (response.toLowerCase().includes(subject)) {
        return `Since you love ${subject}, you might enjoy a career as: ${careers}.`;
      }
    }

    return "I could not match your subject to my list. But you surely have great potential! Keep exploring.";
  };

  const getHobbyCareerAdvice = (response: string): string => {
    const hobbyResponse = response.toLowerCase();

    if (hobbyResponse.includes("games") || hobbyResponse.includes("coding")) {
      return "You may also enjoy a career in technology, like Game Development, Software Engineering, or A-I.";
    } else if (
      hobbyResponse.includes("drawing") ||
      hobbyResponse.includes("writing")
    ) {
      return "You may also enjoy creative careers like Graphic Design, Writing, or Animation.";
    } else if (
      hobbyResponse.includes("building") ||
      hobbyResponse.includes("puzzles")
    ) {
      return "You seem to enjoy problem-solving. Careers like Engineering, Architecture, or Research could fit you.";
    } else if (
      hobbyResponse.includes("helping") ||
      hobbyResponse.includes("animals")
    ) {
      return "You have a kind heart! Careers in teaching, nursing, or social work might suit you.";
    } else if (
      hobbyResponse.includes("outdoors") ||
      hobbyResponse.includes("sports")
    ) {
      return "You might love being a Coach, Park Ranger, or Environmental Scientist.";
    }

    return "It looks like you have many interests. That is wonderful!";
  };

  const startSession = () => {
    console.log("Starting session");
    setIsSessionActive(true);
    setCurrentStep(0);
    setConversation(
      conversationSteps.map((step) => ({
        ...step,
        userResponse: "",
        isComplete: false,
      }))
    );

    // Wait a moment then start speaking
    setTimeout(() => {
      console.log("Speaking welcome message");
      speak(conversationSteps[0].aiText);
    }, 500);
  };

  const resetSession = () => {
    console.log("Resetting session");
    synthRef.current.cancel(); // Stop any current speech
    setIsSessionActive(false);
    setCurrentStep(0);
    setConversation(
      conversationSteps.map((step) => ({
        ...step,
        userResponse: "",
        isComplete: false,
      }))
    );
    setTranscript("");
    stopListening();
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  AI Career Advisor
                </h1>
                <p className="text-sm text-blue-200">
                  Text-to-Speech Interactive System
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
              >
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-2 text-sm text-blue-200">
                <Users className="w-4 h-4" />
                <span>Trinity College School</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-black/30 backdrop-blur-sm border-b border-white/10 p-4">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-white font-semibold mb-4">Voice Settings</h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-blue-200 mb-2">
                  Voice
                </label>
                <select
                  value={ttsSettings.voice}
                  onChange={(e) =>
                    setTtsSettings((prev) => ({
                      ...prev,
                      voice: e.target.value,
                    }))
                  }
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm"
                >
                  {availableVoices.map((voice) => (
                    <option
                      key={voice.name}
                      value={voice.name}
                      className="bg-slate-800"
                    >
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-blue-200 mb-2">
                  Speed: {ttsSettings.rate.toFixed(1)}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={ttsSettings.rate}
                  onChange={(e) =>
                    setTtsSettings((prev) => ({
                      ...prev,
                      rate: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-blue-200 mb-2">
                  Pitch: {ttsSettings.pitch.toFixed(1)}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={ttsSettings.pitch}
                  onChange={(e) =>
                    setTtsSettings((prev) => ({
                      ...prev,
                      pitch: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-blue-200 mb-2">
                  Volume: {Math.round(ttsSettings.volume * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={ttsSettings.volume}
                  onChange={(e) =>
                    setTtsSettings((prev) => ({
                      ...prev,
                      volume: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isSessionActive ? (
          /* Welcome Screen */
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <Headphones className="w-16 h-16 text-white" />
              </div>
              <h2 className="text-5xl font-bold text-white mb-4">
                AI Career Advisor
              </h2>
              <p className="text-xl text-blue-200 mb-8">
                Interactive Text-to-Speech Career Guidance System
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                <Volume2 className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <h3 className="font-semibold text-white mb-3 text-lg">
                  Voice Interaction
                </h3>
                <p className="text-blue-200">
                  Speak naturally with our AI advisor using advanced speech
                  recognition
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                <Brain className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <h3 className="font-semibold text-white mb-3 text-lg">
                  AI-Powered
                </h3>
                <p className="text-blue-200">
                  Get personalized career recommendations based on your
                  interests
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20">
                <Sparkles className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                <h3 className="font-semibold text-white mb-3 text-lg">
                  Interactive
                </h3>
                <p className="text-blue-200">
                  Engaging conversation flow designed for student exploration
                </p>
              </div>
            </div>

            <button
              onClick={startSession}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-6 rounded-2xl font-semibold text-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-2xl hover:shadow-blue-500/25 flex items-center mx-auto space-x-3"
            >
              <Play className="w-6 h-6" />
              <span>Start Voice Session</span>
            </button>
          </div>
        ) : (
          /* Active Session Interface */
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main TTS Interface */}
            <div className="lg:col-span-2">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-8">
                {/* Audio Visualization */}
                <div className="mb-8">
                  <div className="flex items-center justify-center space-x-1 h-24 mb-4">
                    {audioWaveform.map((height, index) => (
                      <div
                        key={index}
                        className={`w-2 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full transition-all duration-100 ${
                          isSpeaking ? "opacity-100" : "opacity-30"
                        }`}
                        style={{ height: `${Math.max(height, 10)}%` }}
                      />
                    ))}
                  </div>
                  <div className="text-center">
                    <p className="text-white text-lg font-medium mb-2">
                      {isSpeaking
                        ? "AI is speaking..."
                        : isListening
                        ? "Listening..."
                        : "Ready to interact"}
                    </p>
                    <p className="text-blue-200 text-sm">
                      Step {currentStep + 1} of {conversationSteps.length}
                    </p>
                  </div>
                </div>

                {/* Current AI Message */}
                <div className="bg-black/20 rounded-xl p-6 mb-6">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-medium mb-2">
                        AI Career Advisor
                      </h4>
                      <p className="text-blue-100 leading-relaxed">
                        {conversation[currentStep]?.aiText || "Loading..."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Previous AI Messages (Career Advice) */}
                {conversation.slice(0, currentStep).map((step, index) => {
                  // Check if this is a career advice step
                  const isCareerAdvice = step.id.includes("advice");
                  // Check if this is a completed user response
                  const isUserResponse = step.userResponse && step.isComplete;

                  if (isCareerAdvice) {
                    return (
                      <div
                        key={step.id}
                        className="bg-purple-500/20 rounded-xl p-6 mb-6"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-white font-medium mb-2">
                              Career Recommendation
                            </h4>
                            <p className="text-purple-100 leading-relaxed">
                              {step.aiText}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (isUserResponse) {
                    return (
                      <div
                        key={`${step.id}-response`}
                        className="bg-green-500/20 rounded-xl p-6 mb-6"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <MessageSquare className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-white font-medium mb-2">
                              Your Response
                            </h4>
                            <p className="text-green-100">
                              {step.userResponse}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}

                {/* User Response Area */}
                {conversation[currentStep]?.userResponse &&
                  !conversation[currentStep]?.isComplete && (
                    <div className="bg-green-500/20 rounded-xl p-6 mb-6">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-white font-medium mb-2">
                            Your Response
                          </h4>
                          <p className="text-green-100">
                            {conversation[currentStep].userResponse}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                {/* Live Transcript */}
                {isListening && transcript && (
                  <div className="bg-yellow-500/20 rounded-xl p-4 mb-6">
                    <p className="text-yellow-100 text-sm">
                      <span className="font-medium">Listening: </span>
                      {transcript}
                    </p>
                  </div>
                )}

                {/* Control Buttons */}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={
                      isSpeaking
                        ? stopSpeaking
                        : () => speak(conversation[currentStep]?.aiText)
                    }
                    disabled={isListening}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                      isSpeaking
                        ? "bg-red-600 hover:bg-red-700 text-white"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isSpeaking ? (
                      <VolumeX className="w-5 h-5" />
                    ) : (
                      <Volume2 className="w-5 h-5" />
                    )}
                    <span>
                      {isSpeaking ? "Stop Speaking" : "Repeat Question"}
                    </span>
                  </button>

                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={
                      isSpeaking ||
                      (currentStep >= conversationSteps.length - 1 &&
                        !conversation[currentStep]?.aiText.includes("advice"))
                    }
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                      isListening
                        ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
                        : "bg-green-600 hover:bg-green-700 text-white"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isListening ? (
                      <MicOff className="w-5 h-5" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                    <span>
                      {isListening ? "Stop Listening" : "Start Speaking"}
                    </span>
                  </button>

                  <button
                    onClick={resetSession}
                    className="flex items-center space-x-2 px-6 py-3 rounded-xl font-medium bg-gray-600 hover:bg-gray-700 text-white transition-all duration-200"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Progress & Suggestions Panel */}
            <div className="space-y-6">
              {/* Progress Tracker */}
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Session Progress
                </h3>
                <div className="space-y-3">
                  {conversationSteps.map((step, index) => (
                    <div key={step.id} className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          index < currentStep
                            ? "bg-green-500 text-white"
                            : index === currentStep
                            ? "bg-blue-500 text-white"
                            : "bg-white/20 text-white/60"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`text-sm font-medium ${
                            index <= currentStep
                              ? "text-white"
                              : "text-white/60"
                          }`}
                        >
                          {step.id === "welcome"
                            ? "Welcome & Introduction"
                            : step.id === "subject"
                            ? "Favorite Subject"
                            : step.id === "hobby"
                            ? "Hobbies & Interests"
                            : "Career Recommendations"}
                        </p>
                        {conversation[index]?.userResponse && (
                          <p className="text-xs text-green-300 mt-1">
                            ✓ {conversation[index].userResponse}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Suggestions */}
              {currentStep === 1 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6">
                  <h3 className="text-white font-semibold mb-4">
                    Subject Suggestions
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {subjects.slice(0, 8).map((subject) => (
                      <button
                        key={subject}
                        onClick={() => handleUserResponse(subject)}
                        className="text-left p-2 text-sm text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6">
                  <h3 className="text-white font-semibold mb-4">
                    Hobby Suggestions
                  </h3>
                  <div className="space-y-2">
                    {hobbies.slice(0, 6).map((hobby) => (
                      <button
                        key={hobby}
                        onClick={() => handleUserResponse(hobby)}
                        className="w-full text-left p-2 text-sm text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                      >
                        {hobby}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* System Status */}
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6">
                <h3 className="text-white font-semibold mb-4">System Status</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-blue-200">Speech Recognition</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        "webkitSpeechRecognition" in window
                          ? "bg-green-500/20 text-green-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {"webkitSpeechRecognition" in window
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-200">Text-to-Speech</span>
                    <span className="px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-300">
                      Available
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-200">Voice Selected</span>
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-300">
                      {ttsSettings.voice ? "Yes" : "Default"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
