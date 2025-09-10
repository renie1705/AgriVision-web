
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { useTheme } from 'next-themes';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';
import * as tf from '@tensorflow/tfjs';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Icons } from './icons';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function GestureController() {
  const { setTheme } = useTheme();
  const webcamRef = useRef<Webcam>(null);
  const modelRef = useRef<handPoseDetection.HandDetector | null>(null);
  const { toast } = useToast();
  const [isReady, setIsReady] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);

  // Gesture detection state
  const lastWristX = useRef<number | null>(null);
  const gestureTimeout = useRef<NodeJS.Timeout | null>(null);
  const lastGestureTime = useRef<number>(0);

  const loadModel = useCallback(async () => {
    try {
      await tf.setBackend('webgl');
      const model = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        {
          runtime: 'tfjs',
          modelType: 'lite',
          maxHands: 1,
        }
      );
      modelRef.current = model;
      setIsReady(true);
      toast({
        title: 'Gestures Active',
        description: 'Swipe your hand left or right to change themes.',
      });
    } catch (error) {
      console.error('Failed to load hand pose model:', error);
      toast({
        title: 'Gesture Model Failed',
        description: 'Could not load the hand detection model.',
        variant: 'destructive',
      });
    }
  }, [toast]);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        stream.getTracks().forEach(track => track.stop()); // Stop the stream after checking
        loadModel();
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };
    getCameraPermission();
  }, [loadModel]);


  const detectHands = useCallback(async () => {
    if (
      isDetecting ||
      !isReady ||
      !webcamRef.current ||
      !webcamRef.current.video ||
      webcamRef.current.video.readyState !== 4
    ) {
      return;
    }

    setIsDetecting(true);
    const video = webcamRef.current.video;
    const hands = await modelRef.current!.estimateHands(video);

    if (hands.length > 0) {
      const wrist = hands[0].keypoints.find(k => k.name === 'wrist');
      if (wrist) {
        if (lastWristX.current !== null) {
          const deltaX = wrist.x - lastWristX.current;
          
          if (Math.abs(deltaX) > 100) { // Swipe threshold
            const now = Date.now();
            if (now - lastGestureTime.current > 2000) { // 2s cooldown
                if (deltaX > 0) {
                    setTheme('light');
                    toast({ title: 'Theme Changed', description: 'Switched to light mode.' });
                } else {
                    setTheme('dark');
                    toast({ title: 'Theme Changed', description: 'Switched to dark mode.' });
                }
                lastGestureTime.current = now;
            }
            lastWristX.current = null; // Reset after gesture
          }
        } else {
            lastWristX.current = wrist.x;
            if (gestureTimeout.current) clearTimeout(gestureTimeout.current);
            gestureTimeout.current = setTimeout(() => {
                lastWristX.current = null;
            }, 1000); // Reset if no swipe in 1s
        }
      }
    } else {
        lastWristX.current = null;
    }

    setIsDetecting(false);
  }, [isDetecting, isReady, setTheme, toast]);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isReady && hasCameraPermission) {
      intervalId = setInterval(detectHands, 200); // Run detection every 200ms
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
      if (gestureTimeout.current) clearTimeout(gestureTimeout.current);
    };
  }, [isReady, hasCameraPermission, detectHands]);

  if (hasCameraPermission === false) {
    return (
        <div className="fixed bottom-6 left-6 z-50">
            <Alert variant="destructive" className="w-auto">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Air gestures require camera access. Please enable permissions in your browser settings.
              </AlertDescription>
            </Alert>
        </div>
    );
  }

  if (hasCameraPermission === null) {
    return null; // Don't show anything while checking for permission
  }

  return (
    <div className="fixed bottom-6 left-6 z-50">
       <Card className="w-48 bg-background/80 backdrop-blur-sm">
         <CardHeader className="p-2">
            <CardTitle className="text-sm flex items-center gap-2">
                {isReady ? <Icons.spinner className="animate-spin text-primary" /> : <Icons.spinner className="animate-spin" />}
                Gesture Control
            </CardTitle>
         </CardHeader>
         <CardContent className="p-0">
            <Webcam
                ref={webcamRef}
                mirrored={true}
                className="w-full h-auto rounded-b-lg"
                videoConstraints={{ width: 220, height: 200, facingMode: 'user' }}
            />
         </CardContent>
       </Card>
    </div>
  );
}
