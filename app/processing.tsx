import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle, Circle, Loader } from 'lucide-react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useVideoStore } from '@/stores/video-store';
import { processVideo } from '@/services/video-processor';

const { width } = Dimensions.get('window');

const PROCESSING_STEPS = [
  { id: 'extract', label: 'Extracting audio', duration: 3000 },
  { id: 'ai', label: 'Processing with AI', duration: 8000 },
  { id: 'subtitles', label: 'Adding subtitles', duration: 4000 },
  { id: 'finalize', label: 'Finalizing video', duration: 2000 },
];

export default function ProcessingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  const { currentVideo, selectedLanguage, setProcessedVideo, setTranscription } = useVideoStore();

  useEffect(() => {
    if (!currentVideo) {
      router.replace('/upload');
      return;
    }

    startProcessing();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const startProcessing = async () => {
    try {
      for (let i = 0; i < PROCESSING_STEPS.length; i++) {
        setCurrentStep(i);
        
        Animated.timing(progressAnim, {
          toValue: (i + 1) / PROCESSING_STEPS.length,
          duration: PROCESSING_STEPS[i].duration,
          useNativeDriver: false,
        }).start();

        if (i === 1) {
          // AI Processing step - make actual API call
          const result = await processVideo(currentVideo!, selectedLanguage);
          setTranscription(result.transcription);
          setProcessedVideo(result.processedVideoUrl);
        } else {
          // Simulate other steps
          await new Promise(resolve => setTimeout(resolve, PROCESSING_STEPS[i].duration));
        }

        setCompletedSteps(prev => [...prev, i]);
      }

      // Navigate to result screen
      setTimeout(() => {
        router.replace('/result');
      }, 500);
    } catch (error) {
      console.error('Processing error:', error);
      Alert.alert(
        'Processing Failed',
        'There was an error processing your video. Please try again.',
        [
          { text: 'OK', onPress: () => router.replace('/upload') }
        ]
      );
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={['#0F172A', '#1E293B', '#0F172A']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    })
                  }
                ]}
              >
                <LinearGradient
                  colors={['#6366F1', '#EC4899']}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </Animated.View>
            </View>
            <Text style={styles.progressText}>
              {Math.round((currentStep + 1) / PROCESSING_STEPS.length * 100)}%
            </Text>
          </View>

          <View style={styles.stepsContainer}>
            {PROCESSING_STEPS.map((step, index) => (
              <View key={step.id} style={styles.stepItem}>
                <View style={styles.stepIcon}>
                  {completedSteps.includes(index) ? (
                    <CheckCircle color="#10B981" size={24} />
                  ) : currentStep === index ? (
                    <Animated.View style={{ transform: [{ rotate: spin }] }}>
                      <Loader color="#6366F1" size={24} />
                    </Animated.View>
                  ) : (
                    <Circle color="#475569" size={24} />
                  )}
                </View>
                <Text style={[
                  styles.stepLabel,
                  completedSteps.includes(index) && styles.stepLabelCompleted,
                  currentStep === index && styles.stepLabelActive,
                ]}>
                  {step.label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.messageContainer}>
            <Text style={styles.messageTitle}>Processing your video</Text>
            <Text style={styles.messageSubtitle}>
              This usually takes 1-3 minutes depending on video length
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  progressContainer: {
    marginBottom: 50,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(71, 85, 105, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    fontWeight: '600',
  },
  stepsContainer: {
    marginBottom: 50,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepIcon: {
    marginRight: 15,
  },
  stepLabel: {
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
  stepLabelActive: {
    color: '#6366F1',
  },
  stepLabelCompleted: {
    color: '#10B981',
  },
  messageContainer: {
    alignItems: 'center',
  },
  messageTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  messageSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
});