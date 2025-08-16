import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Upload, Film, Check } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Video, ResizeMode } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { useVideoStore } from '@/stores/video-store';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';

const { width } = Dimensions.get('window');

export default function UploadScreen() {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('az');
  const [videoDuration, setVideoDuration] = useState(0);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  const { setVideo, setSelectedLanguage: setStoreLanguage } = useVideoStore();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setSelectedVideo(asset.uri);
      if (asset.duration) {
        setVideoDuration(asset.duration / 1000);
      }
    }
  };

  const handleProcess = () => {
    if (!selectedVideo) {
      Alert.alert('No Video', 'Please select a video first');
      return;
    }

    setVideo(selectedVideo);
    setStoreLanguage(selectedLanguage);
    router.push('/processing');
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
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft color="#94A3B8" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Upload Video</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView 
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.uploadSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <TouchableOpacity 
              style={styles.uploadArea}
              onPress={pickVideo}
              activeOpacity={0.8}
            >
              {selectedVideo ? (
                <View style={styles.videoPreview}>
                  <Video
                    source={{ uri: selectedVideo }}
                    style={styles.video}
                    useNativeControls
                    resizeMode={ResizeMode.CONTAIN}
                    shouldPlay={false}
                  />
                  <View style={styles.videoDuration}>
                    <Text style={styles.durationText}>
                      {Math.floor(videoDuration / 60)}:{String(Math.floor(videoDuration % 60)).padStart(2, '0')}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <LinearGradient
                    colors={['#6366F1', '#EC4899']}
                    style={styles.uploadIconBg}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Upload color="#FFFFFF" size={32} />
                  </LinearGradient>
                  <Text style={styles.uploadTitle}>Select Video</Text>
                  <Text style={styles.uploadSubtitle}>
                    MP4 or MOV • Max 10 minutes
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {selectedVideo && (
              <TouchableOpacity 
                style={styles.changeButton}
                onPress={pickVideo}
              >
                <Text style={styles.changeButtonText}>Change Video</Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          <Animated.View 
            style={[
              styles.languageSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.sectionTitle}>Select Language</Text>
            <ScrollView 
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.languageList}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageCard,
                    selectedLanguage === lang.code && styles.languageCardActive
                  ]}
                  onPress={() => setSelectedLanguage(lang.code)}
                >
                  <Text style={styles.languageFlag}>{lang.flag}</Text>
                  <Text style={[
                    styles.languageName,
                    selectedLanguage === lang.code && styles.languageNameActive
                  ]}>
                    {lang.name}
                  </Text>
                  {selectedLanguage === lang.code && (
                    <Check color="#6366F1" size={16} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          <Animated.View 
            style={[
              styles.buttonContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <TouchableOpacity 
              style={[
                styles.processButton,
                !selectedVideo && styles.processButtonDisabled
              ]}
              onPress={handleProcess}
              disabled={!selectedVideo}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={selectedVideo ? ['#6366F1', '#EC4899'] : ['#475569', '#64748B']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Film color="#FFFFFF" size={20} />
                <Text style={styles.buttonText}>Process Video</Text>
              </LinearGradient>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  uploadSection: {
    marginTop: 20,
    marginBottom: 30,
  },
  uploadArea: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderStyle: 'dashed',
    overflow: 'hidden',
    minHeight: 250,
  },
  uploadPlaceholder: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconBg: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  uploadTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
  },
  videoPreview: {
    width: '100%',
    height: 250,
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoDuration: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  changeButton: {
    marginTop: 15,
    alignSelf: 'center',
  },
  changeButtonText: {
    color: '#6366F1',
    fontSize: 14,
    fontWeight: '600',
  },
  languageSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  languageList: {
    paddingRight: 20,
  },
  languageCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 16,
    padding: 15,
    marginRight: 12,
    minWidth: 100,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageCardActive: {
    borderColor: '#6366F1',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
  },
  languageFlag: {
    fontSize: 32,
    marginBottom: 8,
  },
  languageName: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  languageNameActive: {
    color: '#FFFFFF',
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  buttonContainer: {
    marginTop: 'auto',
  },
  processButton: {
    width: '100%',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  processButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 10,
  },
});