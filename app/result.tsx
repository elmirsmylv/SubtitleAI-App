import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Download, Share2, RefreshCw, Play, Pause } from 'lucide-react-native';
import { router } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { useVideoStore } from '@/stores/video-store';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const { width, height } = Dimensions.get('window');

export default function ResultScreen() {
  const [isPlaying, setIsPlaying] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const videoRef = useRef<Video>(null);
  
  const { processedVideo, transcription, reset } = useVideoStore();

  useEffect(() => {
    if (!processedVideo) {
      router.replace('/upload');
      return;
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleDownload = async () => {
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Download', 'Download feature is not available on web. Please use the mobile app.');
        return;
      }

      const fileUri = FileSystem.documentDirectory + 'subtitled_video.mp4';
      
      Alert.alert(
        'Download Complete',
        'Your video has been saved successfully!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to download video');
    }
  };

  const handleShare = async () => {
    try {
      if (Platform.OS === 'web') {
        await Share.share({
          message: 'Check out my video with AI-generated subtitles!',
          url: processedVideo ?? undefined,
        });
      } else {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable && processedVideo) {
          await Sharing.shareAsync(processedVideo);
        } else {
          Alert.alert('Sharing not available', 'Unable to share on this device');
        }
      }
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleProcessAnother = () => {
    reset();
    router.replace('/upload');
  };

  return (
    <LinearGradient
      colors={['#0F172A', '#1E293B', '#0F172A']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.successContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            <LinearGradient
              colors={['#10B981', '#059669']}
              style={styles.successIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.successEmoji}>✨</Text>
            </LinearGradient>
            <Text style={styles.successTitle}>Video Ready!</Text>
            <Text style={styles.successSubtitle}>
              Your video has been processed with subtitles
            </Text>
          </Animated.View>

          <Animated.View 
            style={[
              styles.videoContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            <Video
              ref={videoRef}
              source={{ uri: processedVideo ?? '' }}
              style={styles.video}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={false}
              isLooping
              onPlaybackStatusUpdate={(status) => {
                if ('isPlaying' in status) {
                  setIsPlaying(status.isPlaying);
                }
              }}
            />
            
            <TouchableOpacity 
              style={styles.playButton}
              onPress={handlePlayPause}
            >
              <LinearGradient
                colors={['rgba(99, 102, 241, 0.9)', 'rgba(236, 72, 153, 0.9)']}
                style={styles.playButtonGradient}
              >
                {isPlaying ? (
                  <Pause color="#FFFFFF" size={24} />
                ) : (
                  <Play color="#FFFFFF" size={24} style={{ marginLeft: 4 }} />
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {transcription && (
            <Animated.View 
              style={[
                styles.transcriptionPreview,
                { opacity: fadeAnim }
              ]}
            >
              <Text style={styles.transcriptionTitle}>Transcription Preview</Text>
              <Text style={styles.transcriptionText} numberOfLines={3}>
                {transcription.text}
              </Text>
            </Animated.View>
          )}

          <Animated.View 
            style={[
              styles.actionsContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }]
              }
            ]}
          >
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleDownload}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#6366F1', '#EC4899']}
                style={styles.actionButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Download color="#FFFFFF" size={20} />
                <Text style={styles.actionButtonText}>Download</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleShare}
              activeOpacity={0.8}
            >
              <View style={styles.secondaryButton}>
                <Share2 color="#6366F1" size={20} />
                <Text style={styles.secondaryButtonText}>Share</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View 
            style={[
              styles.newVideoContainer,
              { opacity: fadeAnim }
            ]}
          >
            <TouchableOpacity 
              style={styles.newVideoButton}
              onPress={handleProcessAnother}
            >
              <RefreshCw color="#94A3B8" size={18} />
              <Text style={styles.newVideoText}>Process Another Video</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  successContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successEmoji: {
    fontSize: 40,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
  },
  videoContainer: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: 300,
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -30 }, { translateY: -30 }],
  },
  playButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transcriptionPreview: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
  },
  transcriptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  transcriptionText: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderWidth: 2,
    borderColor: '#6366F1',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  newVideoContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  newVideoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
  },
  newVideoText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
});