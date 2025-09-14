
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Icons } from '@/components/icons';
import { chat, textToSpeech } from '@/app/actions';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type Message = {
  role: 'user' | 'model';
  content: string;
  audioDataUri?: string;
};

// Add SpeechRecognition to the window object
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const supportedLanguages = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'hi-IN', label: 'हिंदी (Hindi)' },
    { value: 'bn-IN', label: 'বাংলা (Bengali)' },
    { value: 'te-IN', label: 'తెలుగు (Telugu)' },
    { value: 'mr-IN', label: 'मराठी (Marathi)' },
    { value: 'ta-IN', label: 'தமிழ் (Tamil)' },
    { value: 'gu-IN', label: 'ગુજરાતી (Gujarati)' },
    { value: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)' },
    { value: 'ml-IN', label: 'മലയാളം (Malayalam)' },
    { value: 'pa-IN', label: 'ਪੰਜਾਬੀ (Punjabi)' },
];

export function AiBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en-US');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = selectedLang;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };


      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        // Automatically submit the form after transcript is received
        handleSubmit(null, transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
        toast({
          title: 'Voice Error',
          description: `An error occurred with voice recognition: ${event.error}`,
          variant: 'destructive'
        });
      };
    }
  }, [toast, selectedLang]);

  const handleToggle = () => {
    setIsOpen(prev => !prev);
    if (messages.length === 0) {
      setMessages([
        {
          role: 'model',
          content: 'Hello! I am AgriBot. How can I help you today?',
        },
      ]);
    }
  };

  const handleMicClick = () => {
    if (!recognitionRef.current) {
        toast({
            title: 'Voice Not Supported',
            description: "Your browser doesn't support voice recognition.",
            variant: 'destructive'
        })
        return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = selectedLang;
      recognitionRef.current.start();
    }
  };

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>, voiceInput?: string) => {
    if (e) e.preventDefault();
    const currentInput = voiceInput || input;
    if (!currentInput.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: currentInput };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await chat({ history: [...messages, userMessage] });
      const audioResponse = await textToSpeech(responseText);
      const audioDataUri = audioResponse?.audioDataUri;
      setMessages(prev => [...prev, { role: 'model', content: responseText, audioDataUri }]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          content: 'Sorry, I encountered an error. Please try again.',
        },
      ]);
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          size="icon"
          className="rounded-full h-14 w-14 shadow-lg"
          onClick={handleToggle}
        >
          <Icons.bot className="h-7 w-7" />
        </Button>
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50">
          <Card className="w-[400px] h-[550px] flex flex-col shadow-2xl">
            <CardHeader>
                <div className="flex flex-row items-center gap-3">
                    <Avatar>
                        <AvatarFallback>A</AvatarFallback>
                        <AvatarImage>
                        <Icons.bot className="p-1 text-primary" />
                        </AvatarImage>
                    </Avatar>
                    <div>
                        <CardTitle className="font-headline text-xl">
                        AgriBot
                        </CardTitle>
                        <CardDescription>Your AI Farming Assistant</CardDescription>
                    </div>
                </div>
                <div className="pt-2">
                    <Select value={selectedLang} onValueChange={setSelectedLang}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a language" />
                        </SelectTrigger>
                        <SelectContent>
                            {supportedLanguages.map(lang => (
                                <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
              <ScrollArea className="h-full" ref={scrollAreaRef}>
                <div className="space-y-4 pr-4">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={cn(
                        'flex gap-2 text-sm',
                        message.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                      )}
                    >
                      {message.role === 'model' && (
                        <Icons.bot className="h-6 w-6 text-primary flex-shrink-0" />
                      )}
                      <div
                        className={cn(
                          'rounded-lg px-3 py-2 max-w-[80%]',
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        <p>{message.content}</p>
                        {message.audioDataUri && (
                            <audio controls autoPlay src={message.audioDataUri} className="w-full mt-2 h-8" />
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start gap-2">
                       <Icons.bot className="h-6 w-6 text-primary flex-shrink-0" />
                       <div className="rounded-lg px-3 py-2 bg-muted">
                        <Icons.spinner className="animate-spin h-4 w-4" />
                       </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <form onSubmit={handleSubmit} className="flex w-full gap-2">
                <Input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={isRecording ? "Listening..." : "Ask a question..."}
                  disabled={isLoading}
                />
                 <Button type="button" size="icon" onClick={handleMicClick} variant={isRecording ? 'destructive' : 'ghost'} disabled={isLoading}>
                  <Icons.mic className="h-4 w-4" />
                </Button>
                <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                  <Icons.send className="h-4 w-4" />
                </Button>
              </form>
            </CardFooter>
          </Card>
        </div>
      )}
    </>
  );
}
