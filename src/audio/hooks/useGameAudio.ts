import { useCallback } from 'react';
import { useAudioContext } from '../AudioContext.js';
import { useGameSettings } from '../../hooks/useGameSettings.js';

// Volume multipliers for different sound effects (0.0 - 1.0)
const SOUND_VOLUMES = {
  chop: 0.35,       // Reduced by 30% from 0.5 - main gameplay sound, keep moderate
  hit: 1.0,         // Full volume - important feedback for mistakes
  gameOver: 0.5,    // Reduced by 50% from 1.0 - important game state change
  timerWarning: 0.6 // Moderate volume - warning but not overwhelming
} as const;

// Background music volume (20% as specified in requirements)
const BACKGROUND_MUSIC_VOLUME = 0.2;

export const useGameAudio = () => {
  const { audioManager } = useAudioContext();
  const { settings } = useGameSettings();
  
  const playChopSound = useCallback(() => {
    if (settings.audio.enabled && audioManager?.isReady) {
      audioManager.playSound('chop', { 
        volume: settings.audio.sfxVolume * settings.audio.masterVolume * SOUND_VOLUMES.chop 
      });
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);

  // The chop at a pitch (1 is as recorded), varied slightly so a run of chops never sounds identical
  const playChopAtPitch = useCallback((pitch: number) => {
    if (settings.audio.enabled && audioManager?.isReady) {
      audioManager.playSound('chop', { 
        volume: settings.audio.sfxVolume * settings.audio.masterVolume * SOUND_VOLUMES.chop,
        playbackRate: pitch * (0.94 + Math.random() * 0.12)
      });
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);

  // Rising arpeggio that climbs a step with each level
  const playLevelUp = useCallback((level: number) => {
    if (settings.audio.enabled && audioManager?.isReady) {
      const root = 392 * Math.pow(2, Math.min(level - 2, 7) / 12);
      audioManager.playChime(
        [1, 1.25, 1.5, 2].map(ratio => root * ratio),
        0.25 * settings.audio.sfxVolume * settings.audio.masterVolume
      );
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);
  
  const playHitSound = useCallback(() => {
    if (settings.audio.enabled && audioManager?.isReady) {
      audioManager.playSound('hit', { 
        volume: settings.audio.sfxVolume * settings.audio.masterVolume * SOUND_VOLUMES.hit 
      });
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);
  
  const playGameOverSound = useCallback(() => {
    if (settings.audio.enabled && audioManager?.isReady) {
      audioManager.playSound('gameOver', { 
        volume: settings.audio.sfxVolume * settings.audio.masterVolume * SOUND_VOLUMES.gameOver 
      });
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);
  
  const playTimerWarning = useCallback(() => {
    if (settings.audio.enabled && audioManager?.isReady) {
      audioManager.playSound('timerWarning', { 
        volume: settings.audio.sfxVolume * settings.audio.masterVolume * SOUND_VOLUMES.timerWarning 
      });
    }
  }, [audioManager, settings.audio.enabled, settings.audio.sfxVolume, settings.audio.masterVolume]);
  
  const playBackgroundMusic = useCallback(() => {
    if (settings.audio.enabled && audioManager?.isReady) {
      // Set background music volume (20% of master volume)
      audioManager.setBackgroundMusicVolume(settings.audio.masterVolume * BACKGROUND_MUSIC_VOLUME);
      audioManager.playBackgroundMusic('background');
    }
  }, [audioManager, settings.audio.enabled, settings.audio.masterVolume]);
  
  const stopBackgroundMusic = useCallback(() => {
    if (audioManager?.isReady) {
      audioManager.stopBackgroundMusic();
    }
  }, [audioManager]);
  
  return { 
    playChopSound, 
    playChopAtPitch,
    playHitSound, 
    playGameOverSound, 
    playTimerWarning,
    playLevelUp,
    playBackgroundMusic,
    stopBackgroundMusic
  };
};